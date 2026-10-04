<?php

use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Services\InventoryStockService;

test('cadastra insumo individual com saldo inicial zero e processa importacao em lote', function () {
    // SPECSFY: US-001 FR-001 NFR-002 AC-001
    $service = new InventoryStockService;

    $item = $service->createItem([
        'code' => 'CAB-SOLAR-001',
        'description' => 'Cabo Solar 6mm Preto',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'average_unit_cost' => 4.50,
        'minimum_quantity' => 50,
    ]);

    expect($item)->toBeInstanceOf(InventoryItem::class);
    expect((float) $item->current_quantity)->toBe(0.0);
    expect($item->code)->toBe('CAB-SOLAR-001');

    $batchData = [
        ['code' => 'DISJ-32A-001', 'description' => 'Disjuntor DC 32A', 'category' => 'Proteção', 'unit' => 'un', 'average_unit_cost' => 45.0, 'minimum_quantity' => 10],
        ['code' => 'MC4-PAR-001', 'description' => 'Conector MC4 Par', 'category' => 'Conectores', 'unit' => 'un', 'average_unit_cost' => 3.2, 'minimum_quantity' => 20],
    ];

    $importedCount = $service->importBatch($batchData);
    expect($importedCount)->toBe(2);
});

test('bloqueia estritamente lancamento de saida quando quantidade solicitada for superior ao saldo', function () {
    // SPECSFY: US-001 FR-001 NFR-002 AC-002
    $service = new InventoryStockService;

    $item = $service->createItem([
        'code' => 'MC4-PAR-002',
        'description' => 'Conector MC4 Par Extra',
        'category' => 'Conectores',
        'unit' => 'un',
        'average_unit_cost' => 3.50,
        'minimum_quantity' => 10,
    ]);

    $service->applyStockEntry($item->id, 25, 3.50);

    expect(fn () => $service->applyStockExit($item->id, 30, [
        'destination_type' => 'internal',
    ]))->toThrow(InvalidArgumentException::class, 'Saldo insuficiente');

    $freshItem = InventoryItem::find($item->id);
    expect((float) $freshItem->current_quantity)->toBe(25.0);
});

test('identifica estado de estoque critico quando quantidade for menor ou igual ao minimo e isenta quando minimo for zero', function () {
    // SPECSFY: US-001 FR-001 NFR-001 AC-003
    $service = new InventoryStockService;

    $criticalItem = $service->createItem([
        'code' => 'DISJ-DC-10',
        'description' => 'Disjuntor DC 10A',
        'category' => 'Proteção',
        'unit' => 'un',
        'average_unit_cost' => 40.0,
        'minimum_quantity' => 10,
    ]);

    $service->applyStockEntry($criticalItem->id, 15, 40.0);
    $service->applyStockExit($criticalItem->id, 7, ['destination_type' => 'internal']);

    $reloaded = InventoryItem::find($criticalItem->id);
    expect($reloaded->hasCriticalStock())->toBeTrue();

    $zeroMinItem = $service->createItem([
        'code' => 'FITA-ISO-01',
        'description' => 'Fita Isolante de Alta Tensão',
        'category' => 'Consumíveis',
        'unit' => 'un',
        'average_unit_cost' => 12.0,
        'minimum_quantity' => 0,
    ]);

    $zeroReloaded = InventoryItem::find($zeroMinItem->id);
    expect($zeroReloaded->hasCriticalStock())->toBeFalse();
});
