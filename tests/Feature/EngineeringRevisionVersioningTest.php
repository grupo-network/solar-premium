<?php

// SPECSFY: US-003 FR-003 NFR-001 AC-007

use App\Modules\Engineering\Models\TechnicalDocument;
use App\Modules\Engineering\Models\TechnicalRevision;
use App\Modules\Engineering\Services\RevisionVersioningService;

test('promove nova revisao R01 para vigente e torna R00 obsoleta atomicamente', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-007
    $service = new RevisionVersioningService;

    $document = new TechnicalDocument(['id' => 10, 'title' => 'Diagrama Unifilar Geral']);
    $revR00 = new TechnicalRevision(['document_id' => 10, 'revision_code' => 'R00', 'is_current' => true]);

    $revR01 = $service->publishNewRevision($document, [
        'revision_code' => 'R01',
        'file_path' => 'drawings/diagrama_r01.pdf',
        'change_notes' => 'Ajuste de disjuntor geral de entrada',
    ], [$revR00]);

    expect($revR01->is_current)->toBeTrue();
    expect($revR00->is_current)->toBeFalse();
    expect($revR00->status)->toBe('Obsoleta');
    expect($revR01->status)->toBe('Vigente');
});

test('impede upload de revisao tecnica com codigo duplicado para o mesmo documento', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-007
    $service = new RevisionVersioningService;
    $document = new TechnicalDocument(['id' => 10]);
    $revR00 = new TechnicalRevision(['document_id' => 10, 'revision_code' => 'R00', 'is_current' => true]);

    expect(fn () => $service->publishNewRevision($document, [
        'revision_code' => 'R00',
        'file_path' => 'drawings/diagrama_r00_dup.pdf',
        'change_notes' => 'Tentativa duplicada',
    ], [$revR00]))->toThrow(DomainException::class);
});

test('mantem integridade e rastreabilidade historica de downloads de revisoes obsoletas', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-007
    $service = new RevisionVersioningService;
    $revR00 = new TechnicalRevision([
        'document_id' => 10,
        'revision_code' => 'R00',
        'file_path' => 'drawings/diagrama_r00.pdf',
        'is_current' => false,
        'status' => 'Obsoleta',
    ]);

    $url = $service->getDownloadUrl($revR00);

    expect($url)->not->toBeEmpty();
    expect($url)->toContain('diagrama_r00.pdf');
});
