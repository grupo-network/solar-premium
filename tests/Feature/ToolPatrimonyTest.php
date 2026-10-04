<?php

use App\Modules\Tooling\Models\Tool;
use App\Modules\Tooling\Services\ToolingService;

test('atualiza status da ferramenta para em campo automaticamente ao emitir termo', function () {
    // SPECSFY: US-003 FR-003 NFR-003 AC-008
    $service = new ToolingService;

    $tool = $service->createTool([
        'patrimony_code' => 'FER-003',
        'name' => 'Megômetro Digital',
        'category' => 'Instrumentos de Medição',
    ]);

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
        'patrimony_code' => 'FER-004',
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
        'patrimony_code' => 'FER-005',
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
        'patrimony_code' => 'FER-006',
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
