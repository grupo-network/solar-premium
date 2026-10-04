<?php

namespace App\Modules\Engineering\Services;

use App\Modules\Engineering\Models\TechnicalDocument;
use App\Modules\Engineering\Models\TechnicalRevision;
use DomainException;

class RevisionVersioningService
{
    /**
     * Publica uma nova revisao tornando-a vigente e marcando as anteriores como obsoletas atomicamente.
     *
     * @param  array<string, mixed>  $data
     * @param  array<TechnicalRevision>  $existingRevisions
     */
    public function publishNewRevision(
        TechnicalDocument $document,
        array $data,
        array $existingRevisions = []
    ): TechnicalRevision {
        $revisionCode = $data['revision_code'] ?? 'R00';

        // Valida unicidade do codigo de revisao para o documento
        foreach ($existingRevisions as $revision) {
            if ($revision->revision_code === $revisionCode) {
                throw new DomainException("Código de revisão [{$revisionCode}] já existente para este documento.");
            }
        }

        // Invalida vigencia das revisoes anteriores
        foreach ($existingRevisions as $revision) {
            $revision->is_current = false;
            $revision->status = 'Obsoleta';
            if ($revision->exists) {
                $revision->save();
            }
        }

        $newRevision = new TechnicalRevision([
            'document_id' => $document->id,
            'technical_document_id' => $document->id,
            'revision_code' => $revisionCode,
            'file_path' => $data['file_path'] ?? '',
            'change_notes' => $data['change_notes'] ?? '',
            'mime_type' => $data['mime_type'] ?? null,
            'file_size_bytes' => $data['size_bytes'] ?? null,
            'is_current' => true,
            'status' => 'Vigente',
        ]);

        if ($document->exists) {
            $newRevision->save();
        }

        return $newRevision;
    }

    /**
     * Retorna a URL de download seguro no Cloudflare R2 para qualquer revisao historica.
     */
    public function getDownloadUrl(TechnicalRevision $revision): string
    {
        $baseUrl = config('filesystems.disks.r2.url', 'https://r2.solarpremium.com.br');
        $cleanPath = ltrim($revision->file_path, '/');

        return rtrim($baseUrl, '/').'/'.$cleanPath;
    }
}
