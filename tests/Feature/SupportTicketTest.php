<?php

use App\Modules\Maintenance\Models\SupportTicket;
use App\Modules\Projects\Models\Project;
use Carbon\Carbon;

test('abre chamado corretivo e calcula sla automaticamente por prioridade', function () {
    // SPECSFY: US-003 FR-003 NFR-002 AC-007
    $project = Project::create([
        'code' => 'USN-CH-01',
        'client_name' => 'Fazenda Alfa Solar',
        'power_kwp' => 300.0,
    ]);

    Carbon::setTestNow('2026-10-02 10:00:00');

    $response = $this->postJson('/api/maintenance/tickets', [
        'project_id' => $project->id,
        'title' => 'Inversor 01 desarmado após surto de tensão',
        'description' => 'Disjuntor termomagnético abriu e display acusa falha de isolamento.',
        'origin_channel' => 'whatsapp',
        'priority' => 'critica',
        'assigned_to' => 'Carlos Eletricista',
    ]);

    $response->assertStatus(201);
    $data = $response->json();

    expect($data['ticket_number'])->toBe('CH-001');
    expect($data['status'])->toBe('aberto');
    expect($data['priority'])->toBe('critica');

    // 24 horas úteis para crítica
    $expectedSla = Carbon::parse('2026-10-03 10:00:00');
    expect(Carbon::parse($data['sla_due_at'])->toDateTimeString())->toBe($expectedSla->toDateTimeString());

    Carbon::setTestNow();
});

test('atualiza status e encerra chamado com parecer tecnico', function () {
    // SPECSFY: US-003 FR-003 NFR-002 AC-008
    $project = Project::create([
        'code' => 'USN-CH-02',
        'client_name' => 'Posto Combustíveis Sol',
        'power_kwp' => 75.0,
    ]);

    $ticket = SupportTicket::create([
        'project_id' => $project->id,
        'ticket_number' => 'CH-002',
        'title' => 'Cabo de comunicação solto',
        'description' => 'Datalogger parou de enviar pacotes.',
        'origin_channel' => 'telefone',
        'priority' => 'media',
        'sla_due_at' => Carbon::now()->addHours(72),
        'status' => 'em_atendimento',
    ]);

    $response = $this->patchJson("/api/maintenance/tickets/{$ticket->id}/status", [
        'status' => 'resolvido',
        'resolution_notes' => 'Conector RJ45 crimpado novamente e comunicação restabelecida.',
    ]);

    $response->assertStatus(200);

    $freshTicket = SupportTicket::find($ticket->id);
    expect($freshTicket->status)->toBe('resolvido');
    expect($freshTicket->resolution_notes)->toContain('comunicação restabelecida');
    expect($freshTicket->resolved_at)->not->toBeNull();
});

test('identifica estouro de prazo limite de sla', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-009
    $project = Project::create([
        'code' => 'USN-CH-03',
        'client_name' => 'Usina Atrasada',
        'power_kwp' => 150.0,
    ]);

    $expiredTicket = SupportTicket::create([
        'project_id' => $project->id,
        'ticket_number' => 'CH-003',
        'title' => 'Chamado Atrasado',
        'description' => 'SLA venceu ontem',
        'origin_channel' => 'email',
        'priority' => 'alta',
        'sla_due_at' => Carbon::now()->subHours(5),
        'status' => 'aberto',
    ]);

    expect($expiredTicket->isSlaBreached())->toBeTrue();

    $validTicket = SupportTicket::create([
        'project_id' => $project->id,
        'ticket_number' => 'CH-004',
        'title' => 'Chamado no Prazo',
        'description' => 'SLA válido por mais 40h',
        'origin_channel' => 'email',
        'priority' => 'alta',
        'sla_due_at' => Carbon::now()->addHours(40),
        'status' => 'aberto',
    ]);

    expect($validTicket->isSlaBreached())->toBeFalse();
});
