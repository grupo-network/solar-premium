<?php

// SPECSFY: US-001 FR-001 NFR-003 AC-002

use App\Modules\Crm\Models\CommercialProposal;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Crm\Services\ProposalSelectionService;

test('seleciona proposta vencedora entre multiplas opcoes e desmarca concorrentes', function () {
    // SPECSFY: US-001 FR-001 NFR-003 AC-002
    $service = new ProposalSelectionService;

    $opportunity = new Opportunity(['title' => 'Oportunidade Usina Solar 50kWp']);
    $proposalA = new CommercialProposal(['option_name' => 'Opcao A - Inversor String', 'status' => 'Em Analise']);
    $proposalB = new CommercialProposal(['option_name' => 'Opcao B - Microinversores', 'status' => 'Em Analise']);
    $proposalC = new CommercialProposal(['option_name' => 'Opcao C - A Vista', 'status' => 'Em Analise']);

    $result = $service->selectWinningProposal($opportunity, $proposalB, [$proposalA, $proposalC]);

    expect($proposalB->status)->toBe('Aprovada');
    expect($proposalA->status)->toBe('Nao Selecionada');
    expect($proposalC->status)->toBe('Nao Selecionada');
    expect($result)->toHaveKey('winning_proposal_id');
});

test('exige indicacao explicita de proposta aprovada ao assinar contrato', function () {
    // SPECSFY: US-001 FR-001 NFR-003 AC-002
    $service = new ProposalSelectionService;
    $opportunity = new Opportunity(['title' => 'Oportunidade sem proposta selecionada']);

    expect(fn () => $service->validateContractSignature($opportunity, null))
        ->toThrow(InvalidArgumentException::class);
});

test('transfere especificacoes tecnicas da proposta vencedora para o escopo da usina', function () {
    // SPECSFY: US-001 FR-001 NFR-003 AC-002
    $service = new ProposalSelectionService;
    $proposalB = new CommercialProposal([
        'option_name' => 'Opcao B - Microinversores',
        'system_kwp' => 50.0,
        'inverter_type' => 'microinverter',
    ]);

    $scope = $service->extractProjectScope($proposalB);

    expect($scope)->toHaveKey('power_kwp');
    expect($scope['power_kwp'])->toBe(50.0);
    expect($scope['inverter_type'])->toBe('microinverter');
});
