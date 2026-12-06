<?php

use App\Models\User;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Models\InventoryMovement;
use App\Modules\Inventory\Services\InventoryStockService;
use App\Modules\Projects\Models\Project;
use Illuminate\Support\Facades\Storage;

test('cadastra e filtra insumos separadamente entre almoxarifado interno e equipe externa', function () {
    $user = User::factory()->create(['role' => 'administrative']);

    $internalRes = $this->actingAs($user)->postJson('/api/inventory/items', [
        'description' => 'Cabo Solar 6mm Preto',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'location' => 'internal',
        'minimum_quantity' => 100,
        'average_unit_cost' => 4.5,
    ]);

    $internalRes->assertCreated()
        ->assertJsonPath('item.location', 'internal');

    $externalRes = $this->actingAs($user)->postJson('/api/inventory/items', [
        'description' => 'Conector MC4 Par',
        'category' => 'Conectores e Terminais',
        'unit' => 'un',
        'location' => 'external',
        'minimum_quantity' => 20,
        'average_unit_cost' => 3.8,
    ]);

    $externalRes->assertCreated()
        ->assertJsonPath('item.location', 'external');

    $onlyExternal = $this->actingAs($user)->getJson('/api/inventory/items?location=external');
    $onlyExternal->assertOk()->assertJsonCount(1);
    expect($onlyExternal->json('0.description'))->toBe('Conector MC4 Par');

    $onlyInternal = $this->actingAs($user)->getJson('/api/inventory/items?location=internal');
    $onlyInternal->assertOk()->assertJsonCount(1);
    expect($onlyInternal->json('0.description'))->toBe('Cabo Solar 6mm Preto');
});

test('opera entradas e saidas na equipe externa com as mesmas regras do interno', function () {
    $user = User::factory()->create(['role' => 'administrative']);
    $service = new InventoryStockService;

    $externalItem = $service->createItem([
        'description' => 'Disjuntor DC 32A',
        'category' => 'Disjuntores e Proteção',
        'unit' => 'un',
        'location' => 'external',
        'minimum_quantity' => 5,
        'average_unit_cost' => 50.0,
    ]);

    $entryRes = $this->actingAs($user)->postJson('/api/inventory/movements', [
        'inventory_item_id' => $externalItem->id,
        'type' => 'entry',
        'quantity' => 10,
        'unit_cost' => 52.0,
        'supplier' => 'Distribuidora Solar',
        'invoice_number' => 'NF-900',
    ]);

    $entryRes->assertCreated()
        ->assertJsonPath('movement.location', 'external');

    $project = Project::create([
        'code' => 'USI-EXT-001',
        'client_name' => 'Usina Campo Livre',
        'power_kwp' => 500.0,
        'status' => 'Em Obra',
        'address' => 'Rodovia BR-101',
        'city' => 'Montes Claros',
        'state' => 'MG',
    ]);

    $exitRes = $this->actingAs($user)->postJson('/api/inventory/movements', [
        'inventory_item_id' => $externalItem->id,
        'type' => 'exit',
        'quantity' => 6,
        'destination_type' => 'project',
        'project_id' => $project->id,
    ]);

    $exitRes->assertCreated()
        ->assertJsonPath('movement.location', 'external')
        ->assertJsonPath('movement.destination_type', 'project');

    $externalItem->refresh();
    expect((float) $externalItem->current_quantity)->toBe(4.0);
    expect($externalItem->hasCriticalStock())->toBeTrue();

    // Bloqueia saldo negativo na equipe externa
    $overExitRes = $this->actingAs($user)->postJson('/api/inventory/movements', [
        'inventory_item_id' => $externalItem->id,
        'type' => 'exit',
        'quantity' => 5,
        'destination_type' => 'internal',
    ]);

    $overExitRes->assertStatus(422);
    expect((float) $externalItem->fresh()->current_quantity)->toBe(4.0);
});

test('importacao em lote para equipe externa nao sobrescreve insumo homonimo do almoxarifado interno', function () {
    $user = User::factory()->create(['role' => 'administrative']);
    $service = new InventoryStockService;

    $internalItem = $service->createItem([
        'description' => 'Cabo Solar 6mm Preto',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'location' => 'internal',
        'average_unit_cost' => 4.5,
    ]);
    $service->applyStockEntry($internalItem->id, 500, 4.5);

    $importRes = $this->actingAs($user)->postJson('/api/inventory/import', [
        'location' => 'external',
        'items' => [
            [
                'description' => 'Cabo Solar 6mm Preto',
                'category' => 'Cabos e Condutores',
                'unit' => 'm',
                'current_quantity' => 80,
                'minimum_quantity' => 20,
                'average_unit_cost' => 4.5,
            ],
        ],
    ]);

    $importRes->assertOk()
        ->assertJsonPath('imported_count', 1)
        ->assertJsonPath('items.0.location', 'external');

    expect((float) $internalItem->fresh()->current_quantity)->toBe(500.0);

    $externalItem = InventoryItem::where('description', 'Cabo Solar 6mm Preto')
        ->where('location', 'external')
        ->first();

    expect($externalItem)->not->toBeNull();
    expect((float) $externalItem->current_quantity)->toBe(80.0);
});

test('transfere diretamente do almoxarifado interno para equipe externa e devolve na direcao inversa sem duplicar', function () {
    $user = User::factory()->create(['role' => 'administrative']);
    $service = new InventoryStockService;

    $internalItem = $service->createItem([
        'description' => 'Cabo Solar 6mm Vermelho',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'location' => 'internal',
        'minimum_quantity' => 100,
        'average_unit_cost' => 5.0,
        'notes' => 'Isolação 1.8kV',
    ]);
    $service->applyStockEntry($internalItem->id, 300, 5.0);

    // 1. Primeira transferência: Interno -> Equipe Externa (cria automaticamente no externo)
    $firstTransfer = $this->actingAs($user)->postJson('/api/inventory/transfers', [
        'source_item_id' => $internalItem->id,
        'quantity' => 120,
        'responsible_name' => 'Carlos Pereira · Equipe 01',
        'notes' => 'Kit semanal de instalação',
    ]);

    $firstTransfer->assertCreated()
        ->assertJsonPath('source_item.location', 'internal')
        ->assertJsonPath('source_item.current_quantity', 180)
        ->assertJsonPath('target_item.location', 'external')
        ->assertJsonPath('target_item.current_quantity', 120)
        ->assertJsonPath('outgoing_movement.type', 'transfer_out')
        ->assertJsonPath('outgoing_movement.responsible_name', 'Carlos Pereira · Equipe 01')
        ->assertJsonPath('incoming_movement.type', 'transfer_in');

    $externalItemId = (int) $firstTransfer->json('target_item.id');
    expect($externalItemId)->toBeGreaterThan(0)->not->toBe($internalItem->id);

    // 2. Segunda transferência do mesmo insumo: soma sem duplicar
    $secondTransfer = $this->actingAs($user)->postJson('/api/inventory/transfers', [
        'source_item_id' => $internalItem->id,
        'quantity' => 30,
    ]);

    $secondTransfer->assertCreated()
        ->assertJsonPath('source_item.current_quantity', 150)
        ->assertJsonPath('target_item.id', $externalItemId)
        ->assertJsonPath('target_item.current_quantity', 150);

    expect(InventoryItem::where('location', 'external')->count())->toBe(1);

    // 3. Devolução: Equipe Externa -> Almoxarifado Interno
    $returnTransfer = $this->actingAs($user)->postJson('/api/inventory/transfers', [
        'source_item_id' => $externalItemId,
        'quantity' => 40,
        'responsible_name' => 'Carlos Pereira · Equipe 01',
        'notes' => 'Sobra de obra devolvida ao galpão',
    ]);

    $returnTransfer->assertCreated()
        ->assertJsonPath('source_item.id', $externalItemId)
        ->assertJsonPath('source_item.location', 'external')
        ->assertJsonPath('source_item.current_quantity', 110)
        ->assertJsonPath('target_item.id', $internalItem->id)
        ->assertJsonPath('target_item.location', 'internal')
        ->assertJsonPath('target_item.current_quantity', 190);

    // 4. Filtro de timeline por tipo=transfer e busca por responsável
    $historyRes = $this->actingAs($user)->getJson('/api/inventory/movements?type=transfer&search=Carlos');
    $historyRes->assertOk();
    expect($historyRes->json('total'))->toBeGreaterThanOrEqual(4);

    // 5. Histórico individual do item externo mostra tanto transfer_in quanto transfer_out
    $externalHistory = InventoryMovement::where('inventory_item_id', $externalItemId)->pluck('type')->all();
    expect($externalHistory)->toContain('transfer_in')->toContain('transfer_out');
});

test('bloqueia transferencia quando quantidade excede saldo disponivel na origem', function () {
    $user = User::factory()->create(['role' => 'administrative']);
    $service = new InventoryStockService;

    $internalItem = $service->createItem([
        'description' => 'Perfil de Alumínio 4.2m',
        'category' => 'Estruturas de Fixação',
        'unit' => 'un',
        'location' => 'internal',
        'average_unit_cost' => 110.0,
    ]);
    $service->applyStockEntry($internalItem->id, 10, 110.0);

    $res = $this->actingAs($user)->postJson('/api/inventory/transfers', [
        'source_item_id' => $internalItem->id,
        'quantity' => 15,
    ]);

    $res->assertStatus(422);
    expect((float) $internalItem->fresh()->current_quantity)->toBe(10.0);
    expect(InventoryItem::where('location', 'external')->count())->toBe(0);
});

test('preserva thumbnail compartilhada apos transferencia quando apenas um dos lados remove a imagem', function () {
    Storage::fake('local');
    $user = User::factory()->create(['role' => 'administrative']);
    $service = new InventoryStockService;

    $sharedPath = 'inventory-thumbnails/shared-item.webp';
    Storage::disk('local')->put($sharedPath, 'fake-webp-content');

    $internalItem = $service->createItem([
        'description' => 'Inversor 5kW Monofásico',
        'category' => 'Inversores e Otimizadores',
        'unit' => 'un',
        'location' => 'internal',
        'average_unit_cost' => 3500.0,
        'thumbnail_disk' => 'local',
        'thumbnail_path' => $sharedPath,
    ]);
    $service->applyStockEntry($internalItem->id, 4, 3500.0);

    $transfer = $service->transferBetweenLocations($internalItem->id, 1);
    $externalItem = $transfer['target_item'];

    expect($externalItem->thumbnail_path)->toBe($sharedPath);

    // Remover imagem do item interno NÃO deve apagar o arquivo enquanto o externo ainda referencia
    $this->actingAs($user)->putJson("/api/inventory/items/{$internalItem->id}", [
        'description' => $internalItem->description,
        'category' => $internalItem->category,
        'unit' => $internalItem->unit,
        'remove_image' => true,
    ])->assertOk();

    Storage::disk('local')->assertExists($sharedPath);
    expect($externalItem->fresh()->thumbnail_path)->toBe($sharedPath);
});
