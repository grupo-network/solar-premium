<?php

use App\Models\Team;
use App\Models\User;
use App\Modules\Maintenance\Models\MaintenanceContract;
use App\Modules\Maintenance\Models\SupportTicket;
use App\Modules\Projects\Models\Project;
use Carbon\Carbon;

test('carrega tela inicial de operacao e manutencao e calcula kpis corretamente', function () {
    // SPECSFY: FR-005 NFR-001 NFR-002 NFR-003 AC-001 AC-007
    $user = User::factory()->create(['role' => 'engineer']);
    $team = Team::forceCreate([
        'name' => 'Solar EPC Teste',
        'slug' => 'solar-epc-teste',
        'is_personal' => false,
    ]);
    $team->members()->attach($user, ['role' => 'admin']);
    $user->update(['current_team_id' => $team->id]);

    $project = Project::create([
        'code' => 'USN-KPI-01',
        'client_name' => 'Usina KPI Solar',
        'power_kwp' => 250.0,
    ]);

    MaintenanceContract::create([
        'team_id' => $team->id,
        'project_id' => $project->id,
        'contract_number' => 'CTR-KPI-01',
        'client_name' => 'Usina KPI Solar',
        'periodicity' => 'trimestral',
        'recurring_value' => 2000.0,
        'start_date' => '2026-10-01',
        'renewal_date' => '2027-01-01',
        'status' => 'ativo',
    ]);

    SupportTicket::create([
        'team_id' => $team->id,
        'project_id' => $project->id,
        'ticket_number' => 'CH-KPI-01',
        'title' => 'Anomalia Crítica',
        'description' => 'Parada de geração',
        'origin_channel' => 'whatsapp',
        'priority' => 'critica',
        'sla_due_at' => Carbon::now()->addHours(24),
        'status' => 'aberto',
    ]);

    $response = $this->actingAs($user)->get('/maintenance');
    $response->assertStatus(200);

    // Endpoint de KPIs
    $kpiResponse = $this->getJson('/api/maintenance/kpis');
    $kpiResponse->assertStatus(200);
    $kpiData = $kpiResponse->json();

    expect($kpiData['active_contracts'])->toBe(1);
    expect($kpiData['open_tickets'])->toBe(1);
    expect($kpiData['critical_tickets'])->toBe(1);
});

test('permite acesso direto demo a tela de manutencao sem bloquear', function () {
    // Rota direta de demo para ergonomia visual
    $response = $this->get('/demo/maintenance');
    $response->assertStatus(200);
});
