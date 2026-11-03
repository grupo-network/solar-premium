<?php

// SPECSFY: US-002 FR-002 NFR-003 AC-006

use App\Models\User;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Services\ProjectStatusTransitionService;

test('altera status macro do projeto no cabecalho e registra log de auditoria', function () {
    // SPECSFY: US-002 FR-002 NFR-003 AC-006
    $service = new ProjectStatusTransitionService;
    $engineer = new User(['id' => 12, 'name' => 'Engenheiro Carlos']);
    $project = new Project(['id' => 1, 'status' => 'Em Homologacao']);

    $result = $service->transitionStatus($project, 'Em Obra', $engineer, 'Parecer de acesso favoravel emitido');

    expect($project->status)->toBe('Em Obra');
    expect($result)->toHaveKey('audit_log_id');
    expect($result['changed_by'])->toBe(12);
    expect($result['previous_status'])->toBe('Em Homologacao');
    expect($result['new_status'])->toBe('Em Obra');
});

test('rejeita transicao de status com valor invalido ou nao mapeado no ciclo macro', function () {
    // SPECSFY: US-002 FR-002 NFR-003 AC-006
    $service = new ProjectStatusTransitionService;
    $engineer = new User(['id' => 12]);
    $project = new Project(['id' => 1, 'status' => 'Em Homologacao']);

    expect(fn () => $service->transitionStatus($project, 'Status Invalido', $engineer, ''))
        ->toThrow(InvalidArgumentException::class);
});

test('assegura tempo de resposta da transicao inferior a 200ms para NFR-003', function () {
    // SPECSFY: US-002 FR-002 NFR-003 AC-006
    $service = new ProjectStatusTransitionService;
    $engineer = new User(['id' => 12]);
    $project = new Project(['id' => 1, 'status' => 'Em Homologacao']);

    $start = microtime(true);
    $service->transitionStatus($project, 'Em Obra', $engineer, 'Parecer aprovado');
    $durationMs = (microtime(true) - $start) * 1000;

    expect($durationMs)->toBeLessThan(200.0);
});

test('suporta o ciclo simplificado de 4 colunas do Kanban de Usinas e Projetos', function () {
    // SPECSFY: US-002 FR-002 NFR-003 AC-006
    $service = new ProjectStatusTransitionService;
    $engineer = new User(['id' => 12, 'name' => 'Engenheiro Carlos']);
    $project = new Project(['id' => 1, 'status' => 'Engenharia']);

    foreach (['Em Obra', 'Concluído', 'Pós-Venda'] as $stage) {
        $result = $service->transitionStatus($project, $stage, $engineer, "Avanco para {$stage}");
        expect($project->status)->toBe($stage);
        expect($result['new_status'])->toBe($stage);
    }
});
