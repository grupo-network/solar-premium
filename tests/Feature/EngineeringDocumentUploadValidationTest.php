<?php

// SPECSFY: US-003 FR-003 NFR-001 AC-009

use App\Modules\Engineering\Services\TechnicalDocumentUploadValidator;

test('aceita uploads de pranchas nos formatos tecnicos PDF e DWG dentro do limite de tamanho', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-009
    $validator = new TechnicalDocumentUploadValidator;

    $validPayload = [
        'filename' => 'diagrama_trifasico.dwg',
        'mime_type' => 'application/acad',
        'size_bytes' => 15 * 1024 * 1024,
        'revision_code' => 'R01',
        'change_notes' => 'Ajuste de bitola dos condutores CC',
    ];

    $result = $validator->validate($validPayload);

    expect($result->isValid())->toBeTrue();
});

test('rejeita upload de arquivo com formato nao permitido ou sem justificativa de revisao', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-009
    $validator = new TechnicalDocumentUploadValidator;

    $invalidPayload = [
        'filename' => 'projeto_executivo.exe',
        'mime_type' => 'application/x-msdownload',
        'size_bytes' => 5000,
        'revision_code' => 'R01',
        'change_notes' => '',
    ];

    $result = $validator->validate($invalidPayload);

    expect($result->isValid())->toBeFalse();
    expect($result->getErrors())->toHaveKey('filename');
    expect($result->getErrors())->toHaveKey('change_notes');
});

test('bloqueia arquivo que exceda o limite maximo de 50 megabytes para Cloudflare R2', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-009
    $validator = new TechnicalDocumentUploadValidator;

    $oversizedPayload = [
        'filename' => 'memorial_descritivo_gigante.pdf',
        'mime_type' => 'application/pdf',
        'size_bytes' => 55 * 1024 * 1024,
        'revision_code' => 'R00',
        'change_notes' => 'Memorial inicial',
    ];

    $result = $validator->validate($oversizedPayload);

    expect($result->isValid())->toBeFalse();
    expect($result->getErrors())->toHaveKey('size_bytes');
});
