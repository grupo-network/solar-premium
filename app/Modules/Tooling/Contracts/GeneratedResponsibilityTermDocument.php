<?php

namespace App\Modules\Tooling\Contracts;

class GeneratedResponsibilityTermDocument
{
    public function __construct(
        protected string $content,
        protected string $filename = 'termo_responsabilidade.pdf',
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
