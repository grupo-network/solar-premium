<?php

namespace App\Modules\Inventory\Services;

use App\Support\CloudflareR2StorageService;
use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use InvalidArgumentException;
use RuntimeException;
use Throwable;

class InventoryImageService
{
    public const int TARGET_SIZE = 600;

    public const int WEBP_QUALITY = 80;

    public const int MAX_SOURCE_BYTES = 10 * 1024 * 1024;

    public const string STORAGE_DIRECTORY = 'inventory/thumbnails';

    public function __construct(
        public CloudflareR2StorageService $r2Storage,
    ) {}

    /**
     * Processa uma imagem enviada via upload, recorta em 600x600 px, converte para WebP e salva no storage.
     *
     * @return array{
     *     disk: string,
     *     path: string,
     *     source_url: ?string,
     *     mime_type: string,
     *     size_bytes: int
     * }
     */
    public function storeFromUploadedFile(
        UploadedFile $file,
        string $slugBase = 'insumo',
        string $directory = self::STORAGE_DIRECTORY
    ): array {
        $realPath = $file->getRealPath();
        $binary = is_string($realPath) && $realPath !== '' ? @file_get_contents($realPath) : false;

        if (! is_string($binary) || $binary === '') {
            throw new InvalidArgumentException('Não foi possível ler o arquivo de imagem enviado.');
        }

        if (strlen($binary) > self::MAX_SOURCE_BYTES) {
            throw new InvalidArgumentException('A imagem excede o limite máximo de 10 MB.');
        }

        $webpBinary = $this->processToSquareWebp($binary);
        $safeSlug = Str::slug($slugBase) ?: 'insumo';
        $stored = $this->r2Storage->storeContents(
            $webpBinary,
            $directory,
            "{$safeSlug}.webp",
            'image/webp'
        );

        return [
            'disk' => $stored['disk'],
            'path' => $stored['path'],
            'source_url' => null,
            'mime_type' => $stored['mime_type'],
            'size_bytes' => $stored['size_bytes'],
        ];
    }

    /**
     * Baixa uma imagem a partir de um link HTTP/HTTPS seguro, recorta em 600x600 px, converte para WebP e salva.
     *
     * @return array{
     *     disk: string,
     *     path: string,
     *     source_url: string,
     *     mime_type: string,
     *     size_bytes: int
     * }
     */
    public function storeFromUrl(
        string $url,
        string $slugBase = 'insumo',
        string $directory = self::STORAGE_DIRECTORY
    ): array {
        $trimmedUrl = trim($url);
        $this->assertSafeImageUrl($trimmedUrl);

        try {
            $response = Http::timeout(8)
                ->connectTimeout(4)
                ->withHeaders([
                    'Accept' => 'image/*',
                    'User-Agent' => 'SolarPremiumERP/1.0',
                ])
                ->get($trimmedUrl);
        } catch (Throwable) {
            throw new InvalidArgumentException('Não foi possível baixar a imagem a partir da URL informada.');
        }

        if (! $response->successful()) {
            throw new InvalidArgumentException("Falha ao baixar imagem (HTTP {$response->status()}).");
        }

        $binary = $response->body();

        if ($binary === '') {
            throw new InvalidArgumentException('A URL informada retornou um conteúdo vazio.');
        }

        if (strlen($binary) > self::MAX_SOURCE_BYTES) {
            throw new InvalidArgumentException('A imagem da URL excede o limite máximo de 10 MB.');
        }

        $webpBinary = $this->processToSquareWebp($binary);
        $safeSlug = Str::slug($slugBase) ?: 'insumo';
        $stored = $this->r2Storage->storeContents(
            $webpBinary,
            $directory,
            "{$safeSlug}.webp",
            'image/webp'
        );

        return [
            'disk' => $stored['disk'],
            'path' => $stored['path'],
            'source_url' => $trimmedUrl,
            'mime_type' => $stored['mime_type'],
            'size_bytes' => $stored['size_bytes'],
        ];
    }

    /**
     * Converte bytes de imagem (JPEG, PNG, GIF, BMP, WebP, AVIF) para WebP 600x600 px com recorte centralizado.
     */
    public function processToSquareWebp(string $binary): string
    {
        if (! function_exists('imagecreatefromstring') || ! function_exists('imagewebp')) {
            throw new RuntimeException('A extensão GD com suporte a WebP não está disponível neste ambiente.');
        }

        $info = @getimagesizefromstring($binary);

        if (! is_array($info) || $info[0] < 1 || $info[1] < 1) {
            throw new InvalidArgumentException('O arquivo informado não é uma imagem válida.');
        }

        $source = @imagecreatefromstring($binary);

        if (! ($source instanceof GdImage)) {
            throw new InvalidArgumentException('Formato de imagem não suportado para conversão em WebP.');
        }

        if ($info[2] === IMAGETYPE_JPEG) {
            $source = $this->applyJpegExifOrientation($source, $binary);
        }

        $srcWidth = imagesx($source);
        $srcHeight = imagesy($source);
        $cropSize = min($srcWidth, $srcHeight);
        $srcX = intdiv($srcWidth - $cropSize, 2);
        $srcY = intdiv($srcHeight - $cropSize, 2);

        $canvas = imagecreatetruecolor(self::TARGET_SIZE, self::TARGET_SIZE);

        if (! ($canvas instanceof GdImage)) {
            throw new RuntimeException('Não foi possível inicializar o canvas para redimensionamento.');
        }

        imagealphablending($canvas, false);
        imagesavealpha($canvas, true);

        $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
        if ($transparent !== false) {
            imagefilledrectangle($canvas, 0, 0, self::TARGET_SIZE, self::TARGET_SIZE, $transparent);
        }

        imagealphablending($canvas, true);

        imagecopyresampled(
            $canvas,
            $source,
            0,
            0,
            $srcX,
            $srcY,
            self::TARGET_SIZE,
            self::TARGET_SIZE,
            $cropSize,
            $cropSize
        );

        imagealphablending($canvas, false);
        imagesavealpha($canvas, true);

        ob_start();
        $encoded = imagewebp($canvas, null, self::WEBP_QUALITY);
        $webpBinary = ob_get_clean();

        unset($source, $canvas);

        if (! $encoded || ! is_string($webpBinary) || $webpBinary === '') {
            throw new RuntimeException('Falha ao comprimir a imagem no formato WebP.');
        }

        return $webpBinary;
    }

    /**
     * Remove uma thumbnail previamente armazenada, se existir.
     */
    public function deleteThumbnail(?string $disk, ?string $path): void
    {
        if (filled($disk) && filled($path)) {
            $this->r2Storage->delete((string) $disk, (string) $path);
        }
    }

    /**
     * Valida URL pública HTTP/HTTPS bloqueando destinos locais ou redes privadas (anti-SSRF).
     */
    protected function assertSafeImageUrl(string $url): void
    {
        if ($url === '' || filter_var($url, FILTER_VALIDATE_URL) === false) {
            throw new InvalidArgumentException('URL de imagem inválida.');
        }

        $parsed = parse_url($url);

        if (! is_array($parsed)) {
            throw new InvalidArgumentException('URL de imagem inválida.');
        }

        $scheme = strtolower((string) ($parsed['scheme'] ?? ''));

        if (! in_array($scheme, ['http', 'https'], true)) {
            throw new InvalidArgumentException('A URL da imagem deve usar protocolo HTTP ou HTTPS.');
        }

        $host = strtolower(trim((string) ($parsed['host'] ?? ''), '[]'));

        if ($host === '') {
            throw new InvalidArgumentException('Host inválido na URL da imagem.');
        }

        $blockedHosts = ['localhost', 'localhost.localdomain', 'ip6-localhost', 'metadata.google.internal'];

        if (
            in_array($host, $blockedHosts, true)
            || str_ends_with($host, '.local')
            || str_ends_with($host, '.internal')
            || str_ends_with($host, '.localhost')
        ) {
            throw new InvalidArgumentException('URL de imagem aponta para um host interno não permitido.');
        }

        if (filter_var($host, FILTER_VALIDATE_IP) !== false) {
            if (filter_var($host, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
                throw new InvalidArgumentException('URL de imagem aponta para um endereço IP privado ou reservado.');
            }

            return;
        }

        if (! app()->runningUnitTests()) {
            $resolvedIps = @gethostbynamel($host);

            if (is_array($resolvedIps)) {
                foreach ($resolvedIps as $ip) {
                    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
                        throw new InvalidArgumentException('O domínio informado resolve para um endereço IP interno não permitido.');
                    }
                }
            }
        }
    }

    /**
     * Corrige a rotação de fotos JPEG conforme orientação EXIF, quando disponível.
     */
    protected function applyJpegExifOrientation(GdImage $image, string $binary): GdImage
    {
        if (! function_exists('exif_read_data')) {
            return $image;
        }

        $stream = @fopen('php://temp', 'r+b');

        if ($stream === false) {
            return $image;
        }

        fwrite($stream, $binary);
        rewind($stream);

        $exif = @exif_read_data($stream);
        fclose($stream);

        $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;

        $angle = match ($orientation) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };

        if ($angle === 0) {
            return $image;
        }

        $rotated = imagerotate($image, $angle, 0);

        return $rotated instanceof GdImage ? $rotated : $image;
    }
}
