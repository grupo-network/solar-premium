<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class AppVersion
{
    public const CACHE_KEY = 'app_version_resolved_v1';

    /**
     * Resolve dinamicamente a versão atual da aplicação sincronizada com o GitHub
     * (APP_VERSION do build/CI -> GitHub Releases/Tags API -> Git local -> fallback).
     *
     * @return array{
     *     label: string,
     *     source: string
     * }
     */
    public function resolve(bool $fresh = false): array
    {
        if ($fresh || app()->runningUnitTests()) {
            return $this->detect();
        }

        $ttlSeconds = app()->isProduction() ? 900 : 300;

        /** @var array{label: string, source: string} $resolved */
        $resolved = Cache::remember(self::CACHE_KEY, $ttlSeconds, fn (): array => $this->detect());

        return $resolved;
    }

    /**
     * Executa a cadeia de detecção de versão sem cache.
     *
     * @return array{
     *     label: string,
     *     source: string
     * }
     */
    public function detect(): array
    {
        $repository = trim((string) config('app.github_repository', 'grupo-network/solar-premium'));
        $configuredVersion = trim((string) config('app.version', ''));

        // 1. Versão explícita injetada pelo build (GitHub Actions / Docker / Portainer / Vercel)
        if ($configuredVersion !== '') {
            return [
                'label' => $this->normalizeVersionLabel($configuredVersion),
                'source' => 'env',
            ];
        }

        // 2. Consulta dinâmica à API do GitHub (Release mais recente -> Tag mais recente)
        if ($repository !== '' && config('app.github_version_lookup', true)) {
            $fromGithub = $this->fetchFromGithubApi($repository);
            if ($fromGithub !== null) {
                return $fromGithub;
            }
        }

        // 3. Repositório Git local (tag mais recente ou commit curto HEAD)
        $localTag = $this->readLocalGitTag();
        if ($localTag !== null) {
            return [
                'label' => $this->normalizeVersionLabel($localTag),
                'source' => 'git_tag',
            ];
        }

        $localCommit = $this->readLocalGitCommit();
        if ($localCommit !== null) {
            return [
                'label' => $localCommit,
                'source' => 'git_commit',
            ];
        }

        // 4. Commit automático da Vercel (quando rodando sem .git)
        $vercelSha = $this->normalizeShortCommit(env('VERCEL_GIT_COMMIT_SHA'));
        if ($vercelSha !== null) {
            return [
                'label' => $vercelSha,
                'source' => 'vercel',
            ];
        }

        // 5. Fallback seguro
        return [
            'label' => 'v1.0.0',
            'source' => 'fallback',
        ];
    }

    /**
     * Consulta a release mais recente ou tag mais recente no GitHub.
     *
     * @return ?array{label: string, source: string}
     */
    protected function fetchFromGithubApi(string $repository): ?array
    {
        try {
            $token = trim((string) config('app.github_token', ''));

            $client = Http::timeout(2)
                ->accept('application/vnd.github+json')
                ->withUserAgent('SolarPremiumERP/1.0');

            if ($token !== '') {
                $client = $client->withToken($token);
            }

            $releaseResponse = $client->get("https://api.github.com/repos/{$repository}/releases/latest");

            if ($releaseResponse->successful()) {
                $tagName = trim((string) $releaseResponse->json('tag_name', ''));
                if ($tagName !== '') {
                    return [
                        'label' => $this->normalizeVersionLabel($tagName),
                        'source' => 'github_release',
                    ];
                }
            }

            // Se não houver Release publicada (404), tenta a tag mais recente
            if ($releaseResponse->status() === 404) {
                $tagsResponse = $client->get("https://api.github.com/repos/{$repository}/tags", [
                    'per_page' => 1,
                ]);

                if ($tagsResponse->successful()) {
                    $firstTag = trim((string) $tagsResponse->json('0.name', ''));
                    if ($firstTag !== '') {
                        return [
                            'label' => $this->normalizeVersionLabel($firstTag),
                            'source' => 'github_tag',
                        ];
                    }
                }
            }
        } catch (Throwable) {
            // Falha de rede ou repositório privado sem token cai silenciosamente no Git local / fallback
        }

        return null;
    }

    protected function readLocalGitTag(): ?string
    {
        if (! is_dir(base_path('.git')) && ! is_file(base_path('.git'))) {
            return null;
        }

        $output = $this->runGitCommand('git describe --tags --abbrev=0');

        return $output !== '' ? $output : null;
    }

    protected function readLocalGitCommit(): ?string
    {
        if (! is_dir(base_path('.git')) && ! is_file(base_path('.git'))) {
            return null;
        }

        $output = $this->runGitCommand('git rev-parse --short HEAD');

        return $this->normalizeShortCommit($output);
    }

    protected function runGitCommand(string $command): string
    {
        try {
            $descriptors = [
                1 => ['pipe', 'w'],
                2 => ['pipe', 'w'],
            ];

            $process = @proc_open($command, $descriptors, $pipes, base_path());

            if (! is_resource($process)) {
                return '';
            }

            $stdout = stream_get_contents($pipes[1]) ?: '';
            fclose($pipes[1]);
            fclose($pipes[2]);

            $exitCode = proc_close($process);

            return $exitCode === 0 ? trim($stdout) : '';
        } catch (Throwable) {
            return '';
        }
    }

    protected function normalizeVersionLabel(string $raw): string
    {
        $trimmed = trim($raw);

        if (str_starts_with($trimmed, 'sha-')) {
            return substr($trimmed, 4);
        }

        if (preg_match('/^\d+\.\d+\.\d+/', $trimmed) === 1) {
            return 'v'.$trimmed;
        }

        return $trimmed;
    }

    protected function normalizeShortCommit(mixed $raw): ?string
    {
        $trimmed = trim((string) $raw);
        if ($trimmed === '') {
            return null;
        }

        if (str_starts_with($trimmed, 'sha-')) {
            $trimmed = substr($trimmed, 4);
        }

        return strlen($trimmed) > 7 ? substr($trimmed, 0, 7) : $trimmed;
    }
}
