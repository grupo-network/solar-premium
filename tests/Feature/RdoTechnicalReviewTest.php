<?php

// SPECSFY: US-004 FR-004 NFR-002 AC-011

use App\Models\User;
use App\Modules\Construction\Models\DailyWorkReport;
use App\Modules\Construction\Services\RdoReviewService;

test('permite ao engenheiro responsavel aprovar formalmente um RDO submetido', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-011
    $service = new RdoReviewService;
    $engineer = new User(['id' => 12, 'name' => 'Engenheiro Carlos', 'role' => 'engineer']);
    $rdo = new DailyWorkReport(['id' => 88, 'status' => 'Submetido', 'project_id' => 1]);

    $result = $service->approve($rdo, $engineer, 'Servicos e fotos em conformidade');

    expect($rdo->status)->toBe('Aprovado');
    expect($rdo->reviewed_by)->toBe(12);
    expect($result->isApproved())->toBeTrue();
});

test('permite solicitar ajuste com parecer tecnico textual obrigatorio e notifica campo', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-011
    $service = new RdoReviewService;
    $engineer = new User(['id' => 12, 'role' => 'engineer']);
    $rdo = new DailyWorkReport(['id' => 89, 'status' => 'Submetido', 'project_id' => 1]);

    $result = $service->requestAdjustment($rdo, $engineer, 'Corrigir efetivo de eletricistas que difere da lista de presenca');

    expect($rdo->status)->toBe('Ajuste Solicitado');
    expect($result->hasNotificationDispatched())->toBeTrue();
    expect($rdo->review_notes)->toContain('Corrigir efetivo');
});

test('bloqueia solicitacao de ajuste quando parecer tecnico for deixado em branco', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-011
    $service = new RdoReviewService;
    $engineer = new User(['id' => 12, 'role' => 'engineer']);
    $rdo = new DailyWorkReport(['id' => 90, 'status' => 'Submetido']);

    expect(fn () => $service->requestAdjustment($rdo, $engineer, ''))
        ->toThrow(InvalidArgumentException::class);
});
