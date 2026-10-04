<?php

namespace App\Modules\Engineering\Services;

class TechnicalDocumentValidationResult
{
    /**
     * @param  array<string, string>  $errors
     */
    public function __construct(
        protected array $errors = []
    ) {}

    public function isValid(): bool
    {
        return empty($this->errors);
    }

    /**
     * @return array<string, string>
     */
    public function getErrors(): array
    {
        return $this->errors;
    }
}
