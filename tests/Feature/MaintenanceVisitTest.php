<?php

use App\Modules\Maintenance\Models\MaintenanceVisit;
use App\Modules\Projects\Models\Project;

test('agenda visita preventiva com data e tecnico responsavel', function () {
    // SPECSFY: US-002 FR-002 NFR-002 AC-004
    $project = Project::create([
        'code' => 'USN-VIS-01',
        'client_name' => 'Usina Preventiva 1',
        'power_kwp' => 200.0,
    ]);

    $response = $this->postJson('/api/maintenance/visits', [
        'project_id' => $project->id,
        'type' => 'preventiva',
        'scheduled_date' => '2026-10-15',
        'technician_name' => 'Carlos Eletricista',
        'notes' => 'Lavagem e termografia de rotina',
    ]);

    $response->assertStatus(201);
    $data = $response->json();

    expect($data['status'])->toBe('agendada');
    expect($data['technician_name'])->toBe('Carlos Eletricista');
    expect($data['type'])->toBe('preventiva');
});

test('realiza transicao de status de visita para em andamento e realizada', function () {
    // SPECSFY: US-002 FR-002 NFR-002 AC-005
    $project = Project::create([
        'code' => 'USN-VIS-02',
        'client_name' => 'Usina Preventiva 2',
        'power_kwp' => 80.0,
    ]);

    $visit = MaintenanceVisit::create([
        'project_id' => $project->id,
        'type' => 'preventiva',
        'scheduled_date' => '2026-10-10',
        'technician_name' => 'Carlos Eletricista',
        'status' => 'agendada',
    ]);

    $resProgress = $this->patchJson("/api/maintenance/visits/{$visit->id}/status", [
        'status' => 'em_andamento',
    ]);
    $resProgress->assertStatus(200);

    expect(MaintenanceVisit::find($visit->id)->status)->toBe('em_andamento');

    $resDone = $this->patchJson("/api/maintenance/visits/{$visit->id}/status", [
        'status' => 'realizada',
    ]);
    $resDone->assertStatus(200);

    expect(MaintenanceVisit::find($visit->id)->status)->toBe('realizada');
});

test('lista visitas cadastradas ordenadas por data', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-006
    $project = Project::create([
        'code' => 'USN-VIS-03',
        'client_name' => 'Usina Preventiva 3',
        'power_kwp' => 120.0,
    ]);

    MaintenanceVisit::create([
        'project_id' => $project->id,
        'type' => 'preventiva',
        'scheduled_date' => '2026-10-20',
        'technician_name' => 'Técnico B',
        'status' => 'agendada',
    ]);

    MaintenanceVisit::create([
        'project_id' => $project->id,
        'type' => 'preventiva',
        'scheduled_date' => '2026-10-10',
        'technician_name' => 'Técnico A',
        'status' => 'agendada',
    ]);

    $response = $this->getJson('/api/maintenance/visits');
    $response->assertStatus(200);
    $data = $response->json();

    expect(count($data))->toBe(2);
    // Mais próximo primeiro
    expect($data[0]['technician_name'])->toBe('Técnico A');
    expect($data[1]['technician_name'])->toBe('Técnico B');
});
