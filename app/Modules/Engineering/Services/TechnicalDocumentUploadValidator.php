<?php

namespace App\Modules\Engineering\Services;

class TechnicalDocumentUploadValidator
{
    public const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

    public const ALLOWED_EXTENSIONS = ['dwg', 'pdf'];

    public const ALLOWED_MIME_TYPES = [
        'application/pdf',
        'application/acad',
        'image/vnd.dwg',
        'application/dwg',
        'application/x-dwg',
        'application/x-autocad',
        'image/x-dwg',
    ];

    /**
     * Valida arquivo tecnico para upload e versionamento no Cloudflare R2.
     *
     * @param  array<string, mixed>  $payload
     */
    public function validate(array $payload): TechnicalDocumentValidationResult
    {
        $errors = [];

        $filename = (string) ($payload['filename'] ?? '');
        $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
        $mimeType = (string) ($payload['mime_type'] ?? '');

        if (! in_array($extension, self::ALLOWED_EXTENSIONS, true) || (! empty($mimeType) && ! in_array($mimeType, self::ALLOWED_MIME_TYPES, true))) {
            $errors['filename'] = 'Formato de arquivo inválido. Apenas desenhos DWG e pranchas PDF são aceitos.';
        }

        $sizeBytes = (int) ($payload['size_bytes'] ?? 0);
        if ($sizeBytes > self::MAX_SIZE_BYTES) {
            $errors['size_bytes'] = 'O arquivo excede o limite máximo permitido de 50MB para armazenamento no Cloudflare R2.';
        }

        $changeNotes = trim((string) ($payload['change_notes'] ?? ''));
        if ($changeNotes === '') {
            $errors['change_notes'] = 'A descrição das alterações desta revisão é obrigatória.';
        }

        return new TechnicalDocumentValidationResult($errors);
    }
}
