<?php

namespace App\Modules\Construction\Services;

class RdoDraft
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function __construct(
        protected array $attributes = []
    ) {}

    public function isPendingSync(): bool
    {
        return (bool) ($this->attributes['pending_sync'] ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function getAttributes(): array
    {
        return $this->attributes;
    }
}
