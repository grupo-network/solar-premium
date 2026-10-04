<?php

use App\Modules\Maintenance\Models\MaintenanceVisit;
use App\Modules\Maintenance\Models\SupportTicket;
use App\Modules\Projects\Models\Project;
use Carbon\Carbon;

test('cadastra laudo tecnico com checklist de 5 itens e medicoes eletricas', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-010 AC-011
    $project = Project::create([
        'code' => 'USN-REP-01',
        'client_name' => 'Usina Laudo 1',
        'power_kwp' => 150.0,
    ]);

    $response = $this->postJson('/api/maintenance/reports', [
        'project_id' => $project->id,
        'technician_name' => 'Marcos Eletrotécnico',
        'visit_date' => '2026-10-02',
        'checklist' => [
            'module_washing' => true,
            'thermography' => true,
            'torque_mechanical' => true,
            'electrical_insulation' => true,
            'inverter_reading' => true,
        ],
        'measurements' => [
            'voc_volts' => 690.5,
            'isc_amperes' => 14.1,
            'insulation_mohm' => 350,
        ],
        'observations' => 'Geração em regime nominal após desobstrução e reaperto.',
        'status' => 'finalizado',
    ]);

    $response->assertStatus(201);
    $data = $response->json();

    expect($data['technician_name'])->toBe('Marcos Eletrotécnico');
    expect($data['checklist']['module_washing'])->toBeTrue();
    expect($data['measurements']['voc_volts'])->toBe(690.5);
    expect($data['status'])->toBe('finalizado');
});

test('vincula laudo a visita e chamado concluindo ambos automaticamente', function () {
    // SPECSFY: US-004 FR-004 NFR-001 AC-012
    $project = Project::create([
        'code' => 'USN-REP-02',
        'client_name' => 'Usina Laudo 2',
        'power_kwp' => 180.0,
    ]);

    $visit = MaintenanceVisit::create([
        'project_id' => $project->id,
        'type' => 'preventiva',
        'scheduled_date' => '2026-10-02',
        'technician_name' => 'Marcos Eletrotécnico',
        'status' => 'em_andamento',
    ]);

    $ticket = SupportTicket::create([
        'project_id' => $project->id,
        'ticket_number' => 'CH-REP-01',
        'title' => 'Anomalia na string 02',
        'description' => 'Disjuntor desarmado',
        'origin_channel' => 'whatsapp',
        'priority' => 'alta',
        'sla_due_at' => Carbon::now()->addHours(48),
        'status' => 'em_atendimento',
    ]);

    $response = $this->postJson('/api/maintenance/reports', [
        'project_id' => $project->id,
        'visit_id' => $visit->id,
        'ticket_id' => $ticket->id,
        'technician_name' => 'Marcos Eletrotécnico',
        'visit_date' => '2026-10-02',
        'checklist' => ['module_washing' => true, 'thermography' => true],
        'measurements' => ['voc_volts' => 700],
        'observations' => 'Reparo efetuado e conferido.',
        'status' => 'finalizado',
    ]);

    $response->assertStatus(201);

    // Visita deve ter transitado para realizada
    expect(MaintenanceVisit::find($visit->id)->status)->toBe('realizada');

    // Chamado deve ter transitado para resolvido
    $freshTicket = SupportTicket::find($ticket->id);
    expect($freshTicket->status)->toBe('resolvido');
    expect($freshTicket->resolved_at)->not->toBeNull();
});
