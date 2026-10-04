<?php

namespace App\Modules\Projects\Services;

class ConversionExecutionResult
{
    public function __construct(
        protected bool $committed,
        protected int|string|null $generatedProjectId = null
    ) {}

    public function isCommitted(): bool
    {
        return $this->committed;
    }

    public function getGeneratedProjectId(): int|string|null
    {
        return $this->generatedProjectId;
    }
}
