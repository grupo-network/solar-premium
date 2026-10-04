<?php

use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Models\InventoryMovement;
use App\Modules\Inventory\Services\InventoryStockService;
use App\Modules\Projects\Models\Project;

test('registra saida de insumos apropriando custo diretamente para usina ativa', function () {
    // SPECSFY: US-002 FR-002 NFR-002 AC-004
    $service = new InventoryStockService;

    $item = $service->createItem([
        'code' => 'CAB-SOLAR-10MM',
        'description' => 'Cabo Solar 10mm Vermelho',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'average_unit_cost' => 7.00,
        'minimum_quantity' => 100,
    ]);

    $service->applyStockEntry($item->id, 500, 7.00);

    $project = Project::firstOrCreate(
        ['code' => 'USI-DEST-001'],
        [
            'client_name' => 'Usina Boa Vista',
            'power_kwp' => 1000.0,
            'status' => 'Em Obra',
            'address' => 'Zona Rural, KM 12',
            'city' => 'Petrolina',
            'state' => 'PE',
        ]
    );

    $movement = $service->applyStockExit($item->id, 200, [
        'destination_type' => 'project',
        'project_id' => $project->id,
    ]);

    expect($movement)->toBeInstanceOf(InventoryMovement::class);
    expect($movement->destination_type)->toBe('project');
    expect($movement->project_id)->toBe($project->id);
    expect((float) $movement->total_cost)->toBe(1400.0);

    $freshItem = InventoryItem::find($item->id);
    expect((float) $freshItem->current_quantity)->toBe(300.0);
});

test('registra saida para consumo interno do galpão sem exigir id de projeto', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-005
    $service = new InventoryStockService;

    $item = $service->createItem([
        'code' => 'LAMP-LED-IND',
        'description' => 'Lâmpada LED Industrial 50W',
        'category' => 'Consumíveis',
        'unit' => 'un',
        'average_unit_cost' => 35.0,
        'minimum_quantity' => 5,
    ]);

    $service->applyStockEntry($item->id, 20, 35.0);

    $movement = $service->applyStockExit($item->id, 4, [
        'destination_type' => 'internal',
    ]);

    expect($movement->destination_type)->toBe('internal');
    expect($movement->project_id)->toBeNull();

    $freshItem = InventoryItem::find($item->id);
    expect((float) $freshItem->current_quantity)->toBe(16.0);
});

test('rejeita saida para outro fim quando justificativa nao for fornecida', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-006
    $service = new InventoryStockService;

    $item = $service->createItem([
        'code' => 'ABRAC-NYLON-01',
        'description' => 'Abraçadeira de Nylon 300mm',
        'category' => 'Fixação',
        'unit' => 'pct',
        'average_unit_cost' => 15.0,
        'minimum_quantity' => 10,
    ]);

    $service->applyStockEntry($item->id, 50, 15.0);

    expect(fn () => $service->applyStockExit($item->id, 5, [
        'destination_type' => 'other',
        'other_destination_notes' => '',
    ]))->toThrow(InvalidArgumentException::class, 'Justificativa obrigatória');
});
