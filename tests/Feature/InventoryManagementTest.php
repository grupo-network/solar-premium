<?php

use App\Models\User;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Services\InventoryStockService;

test('cadastra insumo individual sem SKU gerando id numerico unico e processa importacao em lote', function () {
    // SPECSFY: US-001 FR-001 NFR-002 AC-001
    $service = new InventoryStockService;

    $item = $service->createItem([
        'description' => 'Cabo Solar 6mm Preto',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'average_unit_cost' => 4.50,
        'minimum_quantity' => 50,
    ]);

    expect($item)->toBeInstanceOf(InventoryItem::class);
    expect($item->id)->toBeInt()->toBeGreaterThan(0);
    expect((float) $item->current_quantity)->toBe(0.0);

    $batchData = [
        ['description' => 'Disjuntor DC 32A', 'category' => 'Proteção', 'unit' => 'un', 'current_quantity' => 15.0, 'average_unit_cost' => 45.0, 'minimum_quantity' => 10],
        ['description' => 'Conector MC4 Par', 'category' => 'Conectores', 'unit' => 'un', 'current_quantity' => 120.0, 'average_unit_cost' => 3.2, 'minimum_quantity' => 20],
    ];

    $importedCount = $service->importBatch($batchData);
    expect($importedCount)->toBe(2);
    expect(InventoryItem::pluck('id')->unique()->count())->toBe(3);

    $disjuntor = InventoryItem::where('description', 'Disjuntor DC 32A')->first();
    expect((float) $disjuntor->current_quantity)->toBe(15.0);
});

test('importa insumos em lote via endpoint http definindo saldo atual', function () {
    $user = User::factory()->create(['role' => 'administrative']);

    $response = $this->actingAs($user)->postJson('/api/inventory/import', [
        'items' => [
            [
                'description' => 'Cabo Solar 6mm Preto 1.8kV',
                'category' => 'Cabos e Condutores',
                'unit' => 'm',
                'current_quantity' => 450,
                'minimum_quantity' => 100,
                'average_unit_cost' => 4.5,
            ],
            [
                'description' => 'Disjuntor DC 32A 1000V',
                'category' => 'Disjuntores e Proteção',
                'unit' => 'un',
                'current_quantity' => 12,
                'minimum_quantity' => 20,
                'average_unit_cost' => 55.0,
            ],
        ],
    ]);

    $response->assertOk()
        ->assertJsonPath('imported_count', 2);

    $cable = InventoryItem::where('description', 'Cabo Solar 6mm Preto 1.8kV')->first();
    $breaker = InventoryItem::where('description', 'Disjuntor DC 32A 1000V')->first();

    expect((float) $cable->current_quantity)->toBe(450.0);
    expect((float) $breaker->current_quantity)->toBe(12.0);
});

test('cadastra e atualiza insumo via endpoint http sem exigir SKU gerando id numerico unico', function () {
    $user = User::factory()->create(['role' => 'administrative']);

    $firstResponse = $this->actingAs($user)->postJson('/api/inventory/items', [
        'description' => 'Cabo Solar 10mm Preto',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'minimum_quantity' => 20,
        'average_unit_cost' => 6.80,
    ]);

    $firstResponse->assertCreated();
    $firstId = $firstResponse->json('item.id');
    expect($firstId)->toBeInt()->toBeGreaterThan(0);

    $secondResponse = $this->actingAs($user)->postJson('/api/inventory/items', [
        'description' => 'Conector MC4 Fêmea',
        'category' => 'Conectores e Terminais',
        'unit' => 'un',
        'minimum_quantity' => 10,
        'average_unit_cost' => 3.90,
    ]);

    $secondResponse->assertCreated();
    $secondId = $secondResponse->json('item.id');
    expect($secondId)->toBeInt()->toBeGreaterThan($firstId);

    $updateResponse = $this->actingAs($user)->putJson("/api/inventory/items/{$firstId}", [
        'description' => 'Cabo Solar 10mm Preto 1.8kV',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'minimum_quantity' => 30,
        'average_unit_cost' => 7.10,
    ]);

    $updateResponse->assertOk()
        ->assertJsonPath('item.id', $firstId)
        ->assertJsonPath('item.description', 'Cabo Solar 10mm Preto 1.8kV');
});

test('bloqueia estritamente lancamento de saida quando quantidade solicitada for superior ao saldo', function () {
    // SPECSFY: US-001 FR-001 NFR-002 AC-002
    $service = new InventoryStockService;

    $item = $service->createItem([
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
        'description' => 'Fita Isolante de Alta Tensão',
        'category' => 'Consumíveis',
        'unit' => 'un',
        'average_unit_cost' => 12.0,
        'minimum_quantity' => 0,
    ]);

    $zeroReloaded = InventoryItem::find($zeroMinItem->id);
    expect($zeroReloaded->hasCriticalStock())->toBeFalse();
});
