<?php

namespace App\Support;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use League\Flysystem\AwsS3V3\AwsS3V3Adapter;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class CloudflareR2StorageService
{
    /**
     * Verifica se o disco Cloudflare R2 possui credenciais configuradas no ambiente.
     */
    public function isR2Configured(): bool
    {
        if (! class_exists(AwsS3V3Adapter::class)) {
            return false;
        }

        $diskConfig = config('filesystems.disks.r2', []);

        return is_array($diskConfig)
            && filled($diskConfig['key'] ?? null)
            && filled($diskConfig['secret'] ?? null)
            && filled($diskConfig['bucket'] ?? null)
            && filled($diskConfig['endpoint'] ?? null);
    }

    /**
     * Detecta se o disco 'r2' já foi resolvido/simulado no Storage Manager (ex.: Storage::fake('r2')).
     */
    protected function isR2Faked(): bool
    {
        $manager = Storage::getFacadeRoot();
        if (! is_object($manager)) {
            return false;
        }

        $reflection = new \ReflectionObject($manager);
        if (! $reflection->hasProperty('disks')) {
            return false;
        }

        $disks = $reflection->getProperty('disks')->getValue($manager);

        return is_array($disks) && array_key_exists('r2', $disks);
    }

    /**
     * Resolve o disco efetivo para uploads do sistema.
     * Prioriza Cloudflare R2 quando configurado (ou simulado em testes) e recorre a 'local' caso contrário.
     */
    public function resolveDisk(): string
    {
        $preferred = (string) config('filesystems.uploads_disk', 'r2');

        if ($preferred === 'r2') {
            $r2Config = config('filesystems.disks.r2', []);
            if ($this->isR2Configured() || $this->isR2Faked() || (($r2Config['driver'] ?? null) === 'local')) {
                return 'r2';
            }

            return 'local';
        }

        return $preferred;
    }

    /**
     * Gera um caminho único e seguro para armazenar um objeto no bucket R2.
     */
    public function generateObjectPath(string $directory, string $originalName): string
    {
        $cleanName = $originalName !== '' ? $originalName : 'arquivo';
        $extension = strtolower((string) pathinfo($cleanName, PATHINFO_EXTENSION));
        $safeBaseName = Str::slug((string) pathinfo($cleanName, PATHINFO_FILENAME)) ?: 'arquivo';
        $uniqueName = now()->format('YmdHis').'-'.Str::lower(Str::random(8)).'-'.$safeBaseName
            .($extension !== '' ? '.'.$extension : '');

        $normalizedDir = trim($directory, '/');

        return $normalizedDir !== '' ? $normalizedDir.'/'.$uniqueName : $uniqueName;
    }

    /**
     * Gera uma URL pré-assinada PUT no Cloudflare R2 para upload direto do navegador
     * (contorna o limite de 4,5 MB de payload em Vercel Functions).
     *
     * @return array{
     *     disk: string,
     *     storage_path: string,
     *     upload_url: string,
     *     headers: array<string, mixed>,
     *     expires_in_seconds: int
     * }|null
     */
    public function createPresignedUpload(
        string $directory,
        string $originalName,
        string $mimeType = 'application/octet-stream',
        int $expiresMinutes = 15
    ): ?array {
        if (! $this->isR2Configured()) {
            return null;
        }

        $path = $this->generateObjectPath($directory, $originalName);

        try {
            $presigned = Storage::disk('r2')->temporaryUploadUrl(
                $path,
                now()->addMinutes($expiresMinutes),
                ['ContentType' => $mimeType !== '' ? $mimeType : 'application/octet-stream']
            );

            return [
                'disk' => 'r2',
                'storage_path' => $path,
                'upload_url' => (string) $presigned['url'],
                'headers' => is_array($presigned['headers'] ?? null) ? $presigned['headers'] : [],
                'expires_in_seconds' => $expiresMinutes * 60,
            ];
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * Verifica se um objeto existe no disco informado.
     */
    public function exists(string $disk, string $path): bool
    {
        if ($path === '') {
            return false;
        }

        $resolvedDisk = $this->resolveStoredDisk($disk);

        return Storage::disk($resolvedDisk)->exists($path);
    }

    /**
     * Armazena um arquivo enviado pelo usuário no Cloudflare R2 (ou disco configurado).
     *
     * @return array{
     *     disk: string,
     *     path: string,
     *     name: string,
     *     mime_type: string,
     *     size_bytes: int
     * }
     */
    public function storeUploadedFile(UploadedFile $file, string $directory): array
    {
        $disk = $this->resolveDisk();
        $originalName = $file->getClientOriginalName() ?: 'arquivo';
        $fullPath = $this->generateObjectPath($directory, $originalName);
        $folder = dirname($fullPath);
        $filename = basename($fullPath);

        $storedPath = Storage::disk($disk)->putFileAs(
            $folder === '.' ? '' : $folder,
            $file,
            $filename
        );

        return [
            'disk' => $disk,
            'path' => (string) $storedPath,
            'name' => $originalName,
            'mime_type' => (string) ($file->getClientMimeType() ?: $file->getMimeType() ?: 'application/octet-stream'),
            'size_bytes' => (int) ($file->getSize() ?: 0),
        ];
    }

    /**
     * Armazena conteúdo binário já processado (ex.: thumbnail WebP otimizada) no Cloudflare R2 ou disco local.
     *
     * @return array{
     *     disk: string,
     *     path: string,
     *     mime_type: string,
     *     size_bytes: int
     * }
     */
    public function storeContents(
        string $contents,
        string $directory,
        string $filename,
        string $mimeType = 'application/octet-stream'
    ): array {
        $disk = $this->resolveDisk();
        $path = $this->generateObjectPath($directory, $filename);

        Storage::disk($disk)->put($path, $contents, [
            'ContentType' => $mimeType,
        ]);

        return [
            'disk' => $disk,
            'path' => $path,
            'mime_type' => $mimeType,
            'size_bytes' => strlen($contents),
        ];
    }

    /**
     * Resolve uma URL direta do Cloudflare R2 para ativos inline (thumbnails/fotos),
     * eliminando chamadas ao backend PHP em produção.
     *
     * Prioriza R2_PUBLIC_URL (CDN pública com cache total) e, caso o bucket seja privado,
     * gera uma URL temporária assinada localmente (sem round-trip de rede ao R2).
     */
    public function resolveDirectUrl(
        ?string $disk,
        ?string $path,
        ?int $version = null,
        int $signedTtlMinutes = 360
    ): ?string {
        if (! filled($path)) {
            return null;
        }

        if (($disk ?: 'local') !== 'r2' || $this->isR2Faked()) {
            return null;
        }

        $normalizedPath = ltrim((string) $path, '/');
        $publicUrl = trim((string) config('filesystems.disks.r2.url', ''));

        if ($publicUrl !== '') {
            $encodedPath = implode('/', array_map('rawurlencode', explode('/', $normalizedPath)));
            $url = rtrim($publicUrl, '/').'/'.$encodedPath;

            if ($version !== null && $version > 0) {
                $url .= '?v='.$version;
            }

            return $url;
        }

        if (! $this->isR2Configured()) {
            return null;
        }

        try {
            return Storage::disk('r2')->temporaryUrl(
                $normalizedPath,
                now()->addMinutes($signedTtlMinutes)
            );
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * Entrega um arquivo do Cloudflare R2 via URL pública ou temporária assinada
     * (evita round-trip HEAD desnecessário e o limite de payload em funções serverless)
     * ou faz streaming direto quando armazenado em disco local / ambiente de teste.
     */
    public function streamResponse(
        string $disk,
        string $path,
        string $filename,
        ?string $mimeType = null,
        bool $inline = false
    ): StreamedResponse|RedirectResponse {
        $disposition = ($inline ? 'inline' : 'attachment').'; filename="'.addslashes($filename).'"';

        if ($disk === 'r2' && ! $this->isR2Faked()) {
            $publicUrl = trim((string) config('filesystems.disks.r2.url', ''));

            if ($inline && $publicUrl !== '') {
                $encodedPath = implode('/', array_map('rawurlencode', explode('/', ltrim($path, '/'))));

                return redirect()
                    ->away(rtrim($publicUrl, '/').'/'.$encodedPath)
                    ->header('Cache-Control', 'public, max-age=3600');
            }
        }

        $resolvedDisk = $this->resolveStoredDisk($disk);

        if ($resolvedDisk === 'r2' && $this->isR2Configured() && ! $this->isR2Faked()) {
            try {
                $signedUrl = Storage::disk('r2')->temporaryUrl(
                    $path,
                    now()->addMinutes(30),
                    array_filter([
                        'ResponseContentDisposition' => $disposition,
                        'ResponseContentType' => $mimeType,
                    ])
                );

                return redirect()
                    ->away($signedUrl)
                    ->header('Cache-Control', 'private, max-age=1200');
            } catch (Throwable) {
                // Fallback para streaming caso o endpoint não suporte temporaryUrl
            }
        }

        if (! Storage::disk($resolvedDisk)->exists($path)) {
            abort(404, 'Arquivo não encontrado no storage.');
        }

        $headers = [
            'Content-Type' => $mimeType ?: (Storage::disk($resolvedDisk)->mimeType($path) ?: 'application/octet-stream'),
            'Content-Disposition' => $disposition,
            'Cache-Control' => 'private, max-age=3600',
        ];

        return Storage::disk($resolvedDisk)->response($path, $filename, $headers);
    }

    /**
     * Remove um objeto do storage de forma segura.
     */
    public function delete(string $disk, string $path): void
    {
        $resolvedDisk = $this->resolveStoredDisk($disk);

        if ($path !== '' && Storage::disk($resolvedDisk)->exists($path)) {
            Storage::disk($resolvedDisk)->delete($path);
        }
    }

    protected function resolveStoredDisk(string $disk): string
    {
        if ($disk === 'r2') {
            $r2Config = config('filesystems.disks.r2', []);
            if ($this->isR2Configured() || $this->isR2Faked() || (($r2Config['driver'] ?? null) === 'local')) {
                return 'r2';
            }

            return 'local';
        }

        return $disk !== '' ? $disk : 'local';
    }
}
