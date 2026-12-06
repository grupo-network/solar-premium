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

test('lista insumos por padrao em ordem alfabetica pela descricao na pagina e na api', function () {
    $user = User::factory()->create(['role' => 'administrative']);
    $service = new InventoryStockService;

    $service->createItem([
        'description' => 'Toner Impressora',
        'category' => 'Consumíveis Gerais',
        'unit' => 'un',
    ]);
    $service->createItem([
        'description' => 'adaptador Type-C',
        'category' => 'Conectores e Terminais',
        'unit' => 'un',
    ]);
    $service->createItem([
        'description' => 'Cabo Solar 6mm',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
    ]);

    $apiResponse = $this->actingAs($user)->getJson('/api/inventory/items');
    $apiResponse->assertOk();

    $apiDescriptions = collect($apiResponse->json())->pluck('description')->all();
    expect($apiDescriptions)->toBe([
        'adaptador Type-C',
        'Cabo Solar 6mm',
        'Toner Impressora',
    ]);

    $pageResponse = $this->actingAs($user)->get('/inventory');
    $pageResponse->assertOk();

    $initialItems = collect($pageResponse->original->getData()['page']['props']['initialItems']);
    expect($initialItems->pluck('description')->all())->toBe([
        'adaptador Type-C',
        'Cabo Solar 6mm',
        'Toner Impressora',
    ]);
});

test('importa observacoes em lote e preserva observacoes existentes quando coluna nao e enviada', function () {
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
                'notes' => 'Cobre estanhado com proteção UV',
            ],
        ],
    ]);

    $response->assertOk()
        ->assertJsonPath('imported_count', 1)
        ->assertJsonPath('items.0.notes', 'Cobre estanhado com proteção UV');

    $item = InventoryItem::where('description', 'Cabo Solar 6mm Preto 1.8kV')->firstOrFail();
    expect($item->notes)->toBe('Cobre estanhado com proteção UV');

    // Reimportação sem campo notes não deve apagar observações já cadastradas
    $reimportResponse = $this->actingAs($user)->postJson('/api/inventory/import', [
        'items' => [
            [
                'description' => 'Cabo Solar 6mm Preto 1.8kV',
                'category' => 'Cabos e Condutores',
                'unit' => 'm',
                'current_quantity' => 500,
                'minimum_quantity' => 100,
                'average_unit_cost' => 4.6,
            ],
        ],
    ]);

    $reimportResponse->assertOk();
    $item->refresh();
    expect((float) $item->current_quantity)->toBe(500.0);
    expect($item->notes)->toBe('Cobre estanhado com proteção UV');
});

test('cadastra novo insumo ja definindo estoque atual inicial e registra entrada na timeline', function () {
    $user = User::factory()->create(['role' => 'administrative']);

    $response = $this->actingAs($user)->postJson('/api/inventory/items', [
        'description' => 'Terminal Ilhós 6mm',
        'category' => 'Conectores e Terminais',
        'unit' => 'un',
        'location' => 'external',
        'current_quantity' => 75,
        'minimum_quantity' => 20,
        'average_unit_cost' => 0.85,
    ]);

    $response->assertCreated()
        ->assertJsonPath('item.location', 'external')
        ->assertJsonPath('item.current_quantity', 75)
        ->assertJsonPath('movement.type', 'entry')
        ->assertJsonPath('movement.location', 'external')
        ->assertJsonPath('movement.quantity', 75)
        ->assertJsonPath('movement.supplier', 'Saldo inicial no cadastro');

    $itemId = $response->json('item.id');
    expect((float) InventoryItem::findOrFail($itemId)->current_quantity)->toBe(75.0);
});
