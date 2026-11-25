<?php

use App\Models\User;
use App\Modules\Tooling\Models\Tool;
use App\Modules\Tooling\Services\ToolingService;

test('cadastra e atualiza ferramentas via api sem codigo patrimonial gerando id numerico unico', function () {
    $user = User::factory()->create(['role' => 'administrative']);

    $firstResponse = $this->actingAs($user)->postJson('/api/tools', [
        'name' => 'Alicate Crimpador MC4',
        'category' => 'Ferramentas Manuais',
        'serial_number' => 'SN-1001',
    ]);

    $firstResponse->assertCreated();
    $firstId = $firstResponse->json('tool.id');
    expect($firstId)->toBeInt()->toBeGreaterThan(0);

    $secondResponse = $this->actingAs($user)->postJson('/api/tools', [
        'name' => 'Torquímetro 3/8"',
        'category' => 'Ferramentas Manuais',
    ]);

    $secondResponse->assertCreated();
    $secondId = $secondResponse->json('tool.id');
    expect($secondId)->toBeInt()->toBeGreaterThan($firstId);

    $updateResponse = $this->actingAs($user)->putJson("/api/tools/{$firstId}", [
        'name' => 'Alicate Crimpador MC4 Pro',
        'category' => 'Ferramentas Manuais',
        'status' => 'available',
    ]);

    $updateResponse->assertOk()
        ->assertJsonPath('tool.id', $firstId)
        ->assertJsonPath('tool.name', 'Alicate Crimpador MC4 Pro');
});

test('atualiza status da ferramenta para em campo automaticamente ao emitir termo', function () {
    // SPECSFY: US-003 FR-003 NFR-003 AC-008
    $service = new ToolingService;

    $tool = $service->createTool([
        'name' => 'Megômetro Digital',
        'category' => 'Instrumentos de Medição',
    ]);

    expect($tool->id)->toBeInt()->toBeGreaterThan(0);
    expect($tool->status)->toBe('available');

    $term = $service->issueTerm([
        'requester_name' => 'Lucas Eletricista',
        'destination_type' => 'internal',
        'tool_ids' => [$tool->id],
    ]);

    $reloaded = Tool::find($tool->id);
    expect($reloaded->status)->toBe('in_field');
    expect($reloaded->current_responsibility_term_id)->toBe($term->id);
});

test('bloqueia inclusao de ferramenta ja alocada em outro termo ativo', function () {
    // SPECSFY: US-003 FR-003 NFR-001 AC-009
    $service = new ToolingService;

    $tool = $service->createTool([
        'name' => 'Alicate Decapador Solar',
        'category' => 'Ferramentas Manuais',
    ]);

    $service->issueTerm([
        'requester_name' => 'Equipe A',
        'destination_type' => 'internal',
        'tool_ids' => [$tool->id],
    ]);

    expect(fn () => $service->issueTerm([
        'requester_name' => 'Equipe B',
        'destination_type' => 'internal',
        'tool_ids' => [$tool->id],
    ]))->toThrow(InvalidArgumentException::class, 'Ferramenta indisponível');
});

test('realiza baixa digital de devolucao de ferramenta integra retornando status para disponivel', function () {
    // SPECSFY: US-004 FR-004 NFR-001 AC-010
    $service = new ToolingService;

    $tool = $service->createTool([
        'name' => 'Chave Dinamométrica',
        'category' => 'Ferramentas Manuais',
    ]);

    $term = $service->issueTerm([
        'requester_name' => 'Marcos Encarregado',
        'destination_type' => 'internal',
        'tool_ids' => [$tool->id],
    ]);

    $service->returnTermItem($term->id, $tool->id, [
        'status' => 'returned_intact',
    ]);

    $reloaded = Tool::find($tool->id);
    expect($reloaded->status)->toBe('available');
    expect($reloaded->current_responsibility_term_id)->toBeNull();
});

test('realiza baixa digital com registro de avaria direcionando ferramenta para manutencao', function () {
    // SPECSFY: US-004 FR-004 NFR-002 AC-011
    $service = new ToolingService;

    $tool = $service->createTool([
        'name' => 'Furadeira Martelete SDS-Plus',
        'category' => 'Ferramentas Elétricas',
    ]);

    $term = $service->issueTerm([
        'requester_name' => 'Equipe Canteiro',
        'destination_type' => 'internal',
        'tool_ids' => [$tool->id],
    ]);

    $service->returnTermItem($term->id, $tool->id, [
        'status' => 'returned_damaged',
        'damage_notes' => 'Gatilho com mau contato e carcaça trincada',
    ]);

    $reloaded = Tool::find($tool->id);
    expect($reloaded->status)->toBe('maintenance');
    expect($reloaded->notes)->toContain('Gatilho com mau contato');
});
