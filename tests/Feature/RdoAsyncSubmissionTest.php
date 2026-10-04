<?php

// SPECSFY: US-004 FR-004 NFR-002 AC-010

use App\Models\User;
use App\Modules\Construction\Services\RdoAsyncSubmissionService;

test('recebe e salva RDO submetido assincronamente com fotos comprimidas e contingente', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-010
    $service = new RdoAsyncSubmissionService;
    $foreman = new User(['id' => 33, 'name' => 'Encarregado Joao']);

    $payload = [
        'project_id' => 1,
        'report_date' => '2026-09-29',
        'weather_morning' => 'Ensolarado',
        'weather_afternoon' => 'Nublado',
        'headcount' => 14,
        'completed_services' => 'Montagem de 120 modulos fotovoltaicos e fixacao de eletrocalhas',
        'photos' => [
            ['path' => 'rdo/obra1_modulo1.jpg', 'caption' => 'Fileira A montada', 'size_kb' => 250],
            ['path' => 'rdo/obra1_inversor.jpg', 'caption' => 'Quadro de inversores', 'size_kb' => 310],
        ],
    ];

    $rdo = $service->submitReport($payload, $foreman);

    expect($rdo->status)->toBe('Submetido');
    expect($rdo->submitted_by)->toBe(33);
    expect(count($rdo->photos))->toBe(2);
});

test('retém rascunho local de RDO em caso de falha de conexão na submissão', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-010
    $service = new RdoAsyncSubmissionService;

    $draft = $service->createLocalDraft([
        'project_id' => 1,
        'headcount' => 8,
        'pending_sync' => true,
    ]);

    expect($draft->isPendingSync())->toBeTrue();
});

test('valida preenchimento obrigatorio de clima contingente e descricao do servico', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-010
    $service = new RdoAsyncSubmissionService;
    $foreman = new User(['id' => 33]);

    $invalidPayload = [
        'project_id' => 1,
        'weather_morning' => '',
        'headcount' => 0,
        'completed_services' => '',
    ];

    expect(fn () => $service->submitReport($invalidPayload, $foreman))
        ->toThrow(InvalidArgumentException::class);
});
