<?php

// SPECSFY: US-004 FR-004 NFR-002 AC-012

use App\Modules\Construction\Models\ConstructionMilestone;
use App\Modules\Construction\Services\MilestoneProgressService;

test('recalcula avanco fisico consolidado da obra com base no peso dos marcos', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-012
    $service = new MilestoneProgressService;

    $milestones = [
        new ConstructionMilestone(['title' => 'Topografia e Cercamento', 'weight_percentage' => 10, 'progress_percentage' => 100]),
        new ConstructionMilestone(['title' => 'Fundacoes e Estaqueamento', 'weight_percentage' => 20, 'progress_percentage' => 100]),
        new ConstructionMilestone(['title' => 'Montagem de Estruturas e Modulos', 'weight_percentage' => 40, 'progress_percentage' => 80]),
        new ConstructionMilestone(['title' => 'Cabeamento e Conexao Eletrica', 'weight_percentage' => 30, 'progress_percentage' => 0]),
    ];

    $totalProgress = $service->calculateTotalProgress($milestones);

    // 10*1.0 + 20*1.0 + 40*0.8 + 30*0 = 10 + 20 + 32 + 0 = 62%
    expect($totalProgress)->toBe(62.0);
});

test('valida que soma dos pesos dos marcos deve totalizar 100 por cento', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-012
    $service = new MilestoneProgressService;

    $invalidMilestones = [
        new ConstructionMilestone(['weight_percentage' => 50]),
        new ConstructionMilestone(['weight_percentage' => 30]),
    ];

    expect(fn () => $service->validateMilestoneWeights($invalidMilestones))
        ->toThrow(DomainException::class);
});

test('rejeita porcentagem de progresso de marco menor que zero ou maior que cem', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-012
    $service = new MilestoneProgressService;
    $milestone = new ConstructionMilestone(['weight_percentage' => 25]);

    expect(fn () => $service->updateMilestoneProgress($milestone, 105))
        ->toThrow(InvalidArgumentException::class);
    expect(fn () => $service->updateMilestoneProgress($milestone, -10))
        ->toThrow(InvalidArgumentException::class);
});
