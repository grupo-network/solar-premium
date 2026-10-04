<?php

// SPECSFY: US-002 FR-002 NFR-001 AC-004

use App\Modules\Projects\Services\ProjectConversionService;

test('converte oportunidade com contrato assinado em entidade Projeto com codigo sequencial', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-004
    $service = new ProjectConversionService;

    $opportunityData = [
        'id' => 101,
        'client_name' => 'Agropecuaria Santa Maria',
        'consumer_unit_code' => 'UC-98765432',
        'approved_proposal' => [
            'id' => 501,
            'power_kwp' => 50.0,
            'module_count' => 90,
            'inverter_model' => 'Growatt 50kW',
        ],
    ];

    $project = $service->convertOpportunityToProject($opportunityData);

    expect($project)->toHaveKey('code');
    expect($project['code'])->toMatch('/^USI-\d{4,}$/');
    expect($project['client_name'])->toBe('Agropecuaria Santa Maria');
    expect($project['consumer_unit_code'])->toBe('UC-98765432');
    expect($project['power_kwp'])->toBe(50.0);
    expect($project['status'])->toBe('Em Engenharia');
});

test('falha conversao se oportunidade nao possuir proposta aprovada vinculada', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-004
    $service = new ProjectConversionService;

    $opportunityData = [
        'id' => 102,
        'client_name' => 'Cliente Sem Proposta',
        'approved_proposal' => null,
    ];

    expect(fn () => $service->convertOpportunityToProject($opportunityData))
        ->toThrow(InvalidArgumentException::class);
});

test('garante atomicidade da criacao do projeto e heranca documental em transacao', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-004
    $service = new ProjectConversionService;

    $opportunityData = [
        'id' => 103,
        'client_name' => 'Industria Alfa',
        'consumer_unit_code' => 'UC-11223344',
        'approved_proposal' => ['id' => 502, 'power_kwp' => 75.0],
    ];

    $execution = $service->executeAtomicConversion($opportunityData);

    expect($execution->isCommitted())->toBeTrue();
    expect($execution->getGeneratedProjectId())->not->toBeNull();
});
