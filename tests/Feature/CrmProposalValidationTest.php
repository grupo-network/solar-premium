<?php

// SPECSFY: US-001 FR-001 NFR-001 AC-003

use App\Modules\Crm\Services\ProposalValidationService;

test('bloqueia emissao de proposta quando consumo for zero ou indefinido', function () {
    // SPECSFY: US-001 FR-001 NFR-001 AC-003
    $validator = new ProposalValidationService;

    $payload = [
        'average_consumption_kwh' => 0,
        'modules' => ['brand' => 'Canadian Solar', 'quantity' => 20],
        'inverters' => ['brand' => 'Growatt', 'quantity' => 1],
    ];

    $result = $validator->validate($payload);

    expect($result->isValid())->toBeFalse();
    expect($result->getErrors())->toHaveKey('average_consumption_kwh');
});

test('bloqueia emissao de proposta quando modulos ou inversores nao forem selecionados', function () {
    // SPECSFY: US-001 FR-001 NFR-001 AC-003
    $validator = new ProposalValidationService;

    $payload = [
        'average_consumption_kwh' => 800,
        'modules' => [],
        'inverters' => [],
    ];

    $result = $validator->validate($payload);

    expect($result->isValid())->toBeFalse();
    expect($result->getErrors())->toHaveKey('modules');
    expect($result->getErrors())->toHaveKey('inverters');
});

test('impede transicao de oportunidade para Contrato Assinado com escopo comercial invalido', function () {
    // SPECSFY: US-001 FR-001 NFR-001 AC-003
    $validator = new ProposalValidationService;

    $invalidOpportunity = [
        'status' => 'Proposta Apresentada',
        'has_valid_proposal' => false,
    ];

    expect(fn () => $validator->assertCanTransitionToContractSigned($invalidOpportunity))
        ->toThrow(DomainException::class);
});
