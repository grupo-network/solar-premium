<?php

// SPECSFY: US-003 FR-003 NFR-003 AC-008

use App\Modules\Engineering\Models\HomologationProcess;
use App\Modules\Engineering\Services\HomologationRequirementService;

test('marca processo de homologacao como Em Exigencia e ativa contagem regressiva de prazo', function () {
    // SPECSFY: US-003 FR-003 NFR-003 AC-008
    $service = new HomologationRequirementService;

    $process = new HomologationProcess([
        'id' => 1,
        'distributor' => 'CPFL Paulista',
        'current_stage' => 'Analise de Acesso',
        'is_in_requirement' => false,
    ]);

    $result = $service->flagRequirement($process, [
        'official_letter_path' => 'letters/oficio_exigencia_cpfl.pdf',
        'deadline_days' => 30,
        'requirement_notes' => 'Apresentar calculo de curto-circuito no ponto de conexao',
    ]);

    expect($process->is_in_requirement)->toBeTrue();
    expect($result)->toHaveKey('days_remaining');
    expect($result['days_remaining'])->toBe(30);
    expect($process->deadline_at)->not->toBeNull();
});

test('retorna card de etapa anterior e dispara alerta visual no Kanban ao registrar exigencia', function () {
    // SPECSFY: US-003 FR-003 NFR-003 AC-008
    $service = new HomologationRequirementService;

    $process = new HomologationProcess([
        'id' => 2,
        'current_stage' => 'Vistoria Concessionaria',
        'is_in_requirement' => false,
    ]);

    $service->flagRequirement($process, [
        'official_letter_path' => 'letters/reprovacao_vistoria.pdf',
        'deadline_days' => 15,
        'fallback_stage' => 'Ajuste de Canteiro',
    ]);

    expect($process->current_stage)->toBe('Ajuste de Canteiro');
    expect($process->is_in_requirement)->toBeTrue();
});

test('conclui exigencia e remove sinalizacao visual apos envio de protocolo corretivo', function () {
    // SPECSFY: US-003 FR-003 NFR-003 AC-008
    $service = new HomologationRequirementService;

    $process = new HomologationProcess([
        'id' => 3,
        'current_stage' => 'Ajuste de Canteiro',
        'is_in_requirement' => true,
    ]);

    $service->resolveRequirement($process, 'Protocolo #998877 protocolado na distribuidora');

    expect($process->is_in_requirement)->toBeFalse();
});
