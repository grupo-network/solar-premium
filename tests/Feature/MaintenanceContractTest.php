<?php

use App\Modules\Maintenance\Models\MaintenanceContract;
use App\Modules\Projects\Models\Project;
use Carbon\Carbon;

test('cadastra contrato de manutencao de om com periodicidade e calcula renovacao', function () {
    // SPECSFY: US-001 FR-001 NFR-002 AC-001
    $project = Project::create([
        'code' => 'USN-TEST-01',
        'client_name' => 'Usina Solar Horizonte 100kWp',
        'power_kwp' => 100.0,
        'status' => 'Concluido',
    ]);

    $response = $this->postJson('/api/maintenance/contracts', [
        'project_id' => $project->id,
        'client_name' => 'Usina Solar Horizonte 100kWp',
        'periodicity' => 'trimestral',
        'recurring_value' => 1200.00,
        'start_date' => '2026-10-01',
        'scope' => ['lavagem_modulos', 'termografia', 'reaperto_conexoes'],
        'notes' => 'Contrato com inspeção trimestral completa',
    ]);

    $response->assertStatus(201);
    $data = $response->json();

    expect($data['contract_number'])->toBe('CTR-OM-001');
    expect($data['status'])->toBe('ativo');
    expect((float) $data['recurring_value'])->toEqual(1200.0);
    expect(substr($data['renewal_date'], 0, 10))->toBe('2027-01-01'); // 3 meses após 2026-10-01
});

test('identifica alerta visual de renovacao quando data for menor ou igual a 30 dias', function () {
    // SPECSFY: US-001 FR-001 NFR-001 AC-002
    $project = Project::create([
        'code' => 'USN-TEST-02',
        'client_name' => 'Cliente Renovacao',
        'power_kwp' => 50.0,
    ]);

    $contract = MaintenanceContract::create([
        'project_id' => $project->id,
        'contract_number' => 'CTR-OM-002',
        'client_name' => 'Cliente Renovacao',
        'periodicity' => 'mensal',
        'recurring_value' => 800.00,
        'start_date' => Carbon::now()->subMonth()->toDateString(),
        'renewal_date' => Carbon::now()->addDays(15)->toDateString(), // 15 dias para vencer
        'status' => 'ativo',
    ]);

    expect($contract->isRenewalNear())->toBeTrue();

    // Contrato com mais de 30 dias não está perto
    $farContract = MaintenanceContract::create([
        'project_id' => $project->id,
        'contract_number' => 'CTR-OM-003',
        'client_name' => 'Cliente Distante',
        'periodicity' => 'anual',
        'recurring_value' => 800.00,
        'start_date' => Carbon::now()->toDateString(),
        'renewal_date' => Carbon::now()->addDays(90)->toDateString(),
        'status' => 'ativo',
    ]);

    expect($farContract->isRenewalNear())->toBeFalse();
});

test('valida campos obrigatorios ao cadastrar contrato', function () {
    // SPECSFY: US-001 FR-001 NFR-002 AC-003
    $response = $this->postJson('/api/maintenance/contracts', [
        'periodicity' => 'trimestral',
    ]);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors(['project_id', 'client_name', 'start_date', 'recurring_value']);
});
