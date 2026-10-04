<?php

namespace App\Modules\Crm\Contracts;

class GeneratedProposalDocument
{
    public function __construct(
        protected string $content,
        protected string $filename = 'proposta_solar.pdf',
        protected ?string $storagePath = null
    ) {}

    public function getContent(): string
    {
        return $this->content;
    }

    public function getFilename(): string
    {
        return $this->filename;
    }

    public function getStoragePath(): ?string
    {
        return $this->storagePath;
    }
}
