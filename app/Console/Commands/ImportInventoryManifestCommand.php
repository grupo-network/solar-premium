<?php

namespace App\Console\Commands;

use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Services\InventoryImageService;
use Illuminate\Console\Command;
use Illuminate\Support\Str;
use Throwable;

class ImportInventoryManifestCommand extends Command
{
    /**
     * @var string
     */
    protected $signature = 'inventory:import-manifest
                            {manifest : Caminho do arquivo JSON com os itens parseados}
                            {--worker=0 : Índice do worker atual (0-based)}
                            {--workers=1 : Quantidade total de workers paralelos}
                            {--log-dir= : Diretório opcional para logs JSONL por worker}';

    /**
     * @var string
     */
    protected $description = 'Importa itens de almoxarifado a partir de um manifesto JSON, convertendo fotos do Drive em WebP 600x600 no R2.';

    public function __construct(
        public InventoryImageService $imageService,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        set_time_limit(0);
        ini_set('memory_limit', '512M');

        $manifestPath = (string) $this->argument('manifest');
        $workerId = max(0, (int) $this->option('worker'));
        $totalWorkers = max(1, (int) $this->option('workers'));
        $logDir = (string) ($this->option('log-dir') ?: storage_path('app/private/tmp-import'));

        if (! is_file($manifestPath)) {
            $this->error("Manifesto não encontrado: {$manifestPath}");

            return self::FAILURE;
        }

        $manifest = json_decode((string) file_get_contents($manifestPath), true);

        if (! is_array($manifest)) {
            $this->error('Falha ao decodificar JSON do manifesto.');

            return self::FAILURE;
        }

        $tmpDir = storage_path('app/private/tmp-import');
        $localMirrorDir = storage_path('app/private/inventory/thumbnails');

        foreach ([$tmpDir, $localMirrorDir, $logDir] as $dir) {
            if (! is_dir($dir)) {
                @mkdir($dir, 0777, true);
            }
        }

        $logFile = rtrim($logDir, '/\\').DIRECTORY_SEPARATOR."worker_{$workerId}.jsonl";

        $processed = 0;
        $skipped = 0;
        $photosOk = 0;
        $photoErrors = 0;

        foreach ($manifest as $idx => $item) {
            if (! is_array($item) || (((int) $idx) % $totalWorkers) !== $workerId) {
                continue;
            }

            $desc = (string) ($item['description'] ?? '');
            $rowNum = (int) ($item['row_number'] ?? ((int) $idx + 2));
            $driveId = is_string($item['drive_file_id'] ?? null) ? trim($item['drive_file_id']) : null;

            if ($desc === '') {
                continue;
            }

            $existing = InventoryItem::query()->where('description', $desc)->first();

            if ($existing !== null && ($driveId === null || $driveId === '' || filled($existing->thumbnail_path))) {
                $skipped++;

                continue;
            }

            $thumbDisk = null;
            $thumbPath = null;
            $thumbSource = null;
            $photoStatus = 'no_photo';
            $photoError = null;
            $webpBytesLen = 0;

            if ($driveId !== null && $driveId !== '') {
                $rawTmp = $tmpDir.DIRECTORY_SEPARATOR."w{$workerId}_r{$rowNum}.bin";
                $webpTmp = $tmpDir.DIRECTORY_SEPARATOR."w{$workerId}_r{$rowNum}.webp";

                $dl = $this->downloadFromDrive($driveId, $rawTmp);

                if (! $dl['ok']) {
                    $photoStatus = 'download_failed';
                    $photoError = $dl['error'];
                    $photoErrors++;
                } else {
                    $rawBytes = (string) @file_get_contents($rawTmp);
                    @unlink($rawTmp);

                    $imgBytes = $this->extractImageBytes($rawBytes);
                    unset($rawBytes);

                    if ($imgBytes === null) {
                        $photoStatus = 'extract_failed';
                        $photoError = 'Nenhuma imagem válida encontrada no arquivo baixado.';
                        $photoErrors++;
                    } else {
                        try {
                            $webpBinary = $this->imageService->processToSquareWebp($imgBytes);
                            unset($imgBytes);

                            $webpBytesLen = strlen($webpBinary);
                            file_put_contents($webpTmp, $webpBinary);

                            $slug = Str::limit(Str::slug($desc) ?: 'insumo', 70, '');
                            $objectPath = sprintf('inventory/thumbnails/imp-%04d-%s.webp', $rowNum, $slug);

                            $up = $this->uploadToR2($objectPath, $webpTmp);

                            if (! $up['ok']) {
                                $photoStatus = 'r2_upload_failed';
                                $photoError = $up['error'];
                                $photoErrors++;
                            } else {
                                @file_put_contents(storage_path('app/private/'.$objectPath), $webpBinary);
                                $thumbDisk = 'r2';
                                $thumbPath = $objectPath;
                                $thumbSource = (string) ($item['source_url'] ?? '');
                                $photoStatus = 'ok';
                                $photosOk++;
                            }
                            unset($webpBinary);
                        } catch (Throwable $exception) {
                            $photoStatus = 'convert_failed';
                            $photoError = $exception->getMessage();
                            $photoErrors++;
                        } finally {
                            @unlink($webpTmp);
                        }
                    }
                }
            }

            $attributes = [
                'category' => (string) ($item['category'] ?? 'Outros'),
                'unit' => (string) ($item['unit'] ?? 'un'),
                'current_quantity' => (float) ($item['current_quantity'] ?? 0.0),
                'minimum_quantity' => (float) ($item['minimum_quantity'] ?? 0.0),
                'average_unit_cost' => (float) ($item['average_unit_cost'] ?? 0.0),
                'notes' => isset($item['notes']) && $item['notes'] !== '' ? (string) $item['notes'] : null,
            ];

            if ($thumbPath !== null) {
                $attributes['thumbnail_disk'] = $thumbDisk;
                $attributes['thumbnail_path'] = $thumbPath;
                $attributes['thumbnail_source_url'] = $thumbSource;
            }

            $saved = InventoryItem::updateOrCreate(
                ['description' => $desc],
                $attributes
            );

            $processed++;

            file_put_contents(
                $logFile,
                json_encode([
                    'row' => $rowNum,
                    'id' => $saved->id,
                    'description' => $desc,
                    'photo_status' => $photoStatus,
                    'webp_bytes' => $webpBytesLen,
                    'error' => $photoError,
                ], JSON_UNESCAPED_UNICODE)."\n",
                FILE_APPEND
            );
        }

        $this->line((string) json_encode([
            'worker' => $workerId,
            'processed' => $processed,
            'skipped' => $skipped,
            'photos_ok' => $photosOk,
            'photo_errors' => $photoErrors,
        ]));

        return self::SUCCESS;
    }

    /**
     * Extrai imagem direta ou o maior JPEG embutido em PDFs escaneados pelo Google Drive.
     */
    protected function extractImageBytes(string $raw): ?string
    {
        $directInfo = @getimagesizefromstring($raw);

        if (is_array($directInfo) && $directInfo[0] > 0 && $directInfo[1] > 0) {
            return $raw;
        }

        $bestJpeg = null;
        $bestPixels = 0;
        $offset = 0;
        $len = strlen($raw);

        while ($offset < $len && ($start = strpos($raw, "\xFF\xD8\xFF", $offset)) !== false) {
            $endstream = strpos($raw, 'endstream', $start);
            $chunk = $endstream !== false
                ? substr($raw, $start, $endstream - $start)
                : substr($raw, $start);

            $endPos = strrpos($chunk, "\xFF\xD9");

            if ($endPos !== false) {
                $candidate = substr($chunk, 0, $endPos + 2);
                $info = @getimagesizefromstring($candidate);

                if (is_array($info) && $info[0] > 0 && $info[1] > 0) {
                    $pixels = $info[0] * $info[1];

                    if ($pixels > $bestPixels) {
                        $bestPixels = $pixels;
                        $bestJpeg = $candidate;
                    }
                }
                $offset = $start + $endPos + 2;
            } else {
                $offset = $start + 3;
            }
        }

        return $bestJpeg;
    }

    /**
     * Baixa um arquivo do Google Drive usando o CLI autenticado `gdrive`.
     *
     * @return array{ok: bool, error: ?string}
     */
    protected function downloadFromDrive(string $fileId, string $outPath): array
    {
        $cmd = PHP_OS_FAMILY === 'Windows'
            ? ['cmd.exe', '/c', 'gdrive', 'readonly', 'download', $fileId, '--out', $outPath]
            : ['gdrive', 'readonly', 'download', $fileId, '--out', $outPath];

        $descriptors = [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ];

        for ($attempt = 1; $attempt <= 3; $attempt++) {
            @unlink($outPath);
            $proc = proc_open($cmd, $descriptors, $pipes);

            if (! is_resource($proc)) {
                usleep(500000);

                continue;
            }

            fclose($pipes[0]);
            $stdout = (string) stream_get_contents($pipes[1]);
            $stderr = (string) stream_get_contents($pipes[2]);
            fclose($pipes[1]);
            fclose($pipes[2]);
            $exit = proc_close($proc);

            if ($exit === 0 && is_file($outPath) && filesize($outPath) > 0) {
                return ['ok' => true, 'error' => null];
            }

            if ($attempt < 3) {
                usleep($attempt * 800000);
            } else {
                return ['ok' => false, 'error' => trim($stderr ?: $stdout ?: "exit={$exit}")];
            }
        }

        return ['ok' => false, 'error' => 'Falha desconhecida no download do Drive'];
    }

    /**
     * Envia arquivo WebP diretamente para o bucket Cloudflare R2 via assinatura AWS SigV4.
     *
     * @return array{ok: bool, status: int, error: ?string}
     */
    protected function uploadToR2(string $objectPath, string $localFilePath): array
    {
        /** @var array<string, mixed> $cfg */
        $cfg = config('filesystems.disks.r2', []);
        $accessKey = (string) ($cfg['key'] ?? '');
        $secretKey = (string) ($cfg['secret'] ?? '');
        $region = (string) (($cfg['region'] ?? '') ?: 'auto');
        $bucket = (string) ($cfg['bucket'] ?? '');
        $endpoint = rtrim((string) ($cfg['endpoint'] ?? ''), '/');

        $parsedEndpoint = parse_url($endpoint);
        $scheme = is_array($parsedEndpoint) ? (string) ($parsedEndpoint['scheme'] ?? 'https') : 'https';
        $host = is_array($parsedEndpoint) ? (string) ($parsedEndpoint['host'] ?? '') : '';

        $encodedKey = implode('/', array_map('rawurlencode', explode('/', ltrim($objectPath, '/'))));
        $canonicalUri = '/'.rawurlencode($bucket).'/'.$encodedKey;
        $url = "{$scheme}://{$host}{$canonicalUri}";
        $payloadHash = (string) hash_file('sha256', $localFilePath);
        $contentType = 'image/webp';
        $curlBin = PHP_OS_FAMILY === 'Windows' ? 'curl.exe' : 'curl';

        for ($attempt = 1; $attempt <= 3; $attempt++) {
            $amzDate = gmdate('Ymd\THis\Z');
            $dateStamp = gmdate('Ymd');

            $headersToSign = [
                'content-type' => $contentType,
                'host' => $host,
                'x-amz-content-sha256' => $payloadHash,
                'x-amz-date' => $amzDate,
            ];
            ksort($headersToSign);

            $canonicalHeaders = '';
            foreach ($headersToSign as $k => $v) {
                $canonicalHeaders .= "{$k}:{$v}\n";
            }
            $signedHeaders = implode(';', array_keys($headersToSign));

            $canonicalRequest = implode("\n", [
                'PUT',
                $canonicalUri,
                '',
                $canonicalHeaders,
                $signedHeaders,
                $payloadHash,
            ]);

            $scope = "{$dateStamp}/{$region}/s3/aws4_request";
            $stringToSign = implode("\n", [
                'AWS4-HMAC-SHA256',
                $amzDate,
                $scope,
                hash('sha256', $canonicalRequest),
            ]);

            $kDate = hash_hmac('sha256', $dateStamp, 'AWS4'.$secretKey, true);
            $kRegion = hash_hmac('sha256', $region, $kDate, true);
            $kService = hash_hmac('sha256', 's3', $kRegion, true);
            $kSigning = hash_hmac('sha256', 'aws4_request', $kService, true);
            $signature = hash_hmac('sha256', $stringToSign, $kSigning);

            $authHeader = "AWS4-HMAC-SHA256 Credential={$accessKey}/{$scope}, SignedHeaders={$signedHeaders}, Signature={$signature}";

            $cmd = [
                $curlBin,
                '-sS',
                '-X', 'PUT',
                '--max-time', '25',
                '-w', "\n__HTTP_CODE__:%{http_code}",
                '-H', "Authorization: {$authHeader}",
                '-H', "x-amz-date: {$amzDate}",
                '-H', "x-amz-content-sha256: {$payloadHash}",
                '-H', "Content-Type: {$contentType}",
                '--data-binary', '@'.$localFilePath,
                $url,
            ];

            $descriptors = [
                0 => ['pipe', 'r'],
                1 => ['pipe', 'w'],
                2 => ['pipe', 'w'],
            ];
            $proc = proc_open($cmd, $descriptors, $pipes);

            if (! is_resource($proc)) {
                usleep(500000);

                continue;
            }

            fclose($pipes[0]);
            $stdout = (string) stream_get_contents($pipes[1]);
            $stderr = (string) stream_get_contents($pipes[2]);
            fclose($pipes[1]);
            fclose($pipes[2]);
            $exit = proc_close($proc);

            $httpCode = 0;
            if (preg_match('/__HTTP_CODE__:(\d+)/', $stdout, $m)) {
                $httpCode = (int) $m[1];
            }

            if ($exit === 0 && $httpCode >= 200 && $httpCode < 300) {
                return ['ok' => true, 'status' => $httpCode, 'error' => null];
            }

            if ($attempt < 3) {
                usleep($attempt * 600000);
            } else {
                return ['ok' => false, 'status' => $httpCode, 'error' => trim($stderr ?: $stdout)];
            }
        }

        return ['ok' => false, 'status' => 0, 'error' => 'Falha desconhecida no upload R2'];
    }
}
