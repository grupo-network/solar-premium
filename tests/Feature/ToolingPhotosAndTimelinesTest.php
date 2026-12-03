<?php

use App\Models\User;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Services\InventoryStockService;
use App\Modules\Tooling\Models\Tool;
use App\Modules\Tooling\Services\ToolingService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('upload, substituicao e remocao de foto na ferramenta converte em WebP 600x600 e entrega na rota de thumbnail', function () {
    Storage::fake('r2');

    $user = User::factory()->create(['role' => 'administrative']);

    $createResponse = $this->actingAs($user)
        ->withHeader('Accept', 'application/json')
        ->post('/api/tools', [
            'name' => 'Alicate Crimpador MC4 Pro',
            'category' => 'Ferramentas Manuais',
            'serial_number' => 'SN-MC4-9001',
            'image' => UploadedFile::fake()->image('alicate.png', 1000, 600),
        ]);

    $createResponse->assertCreated()
        ->assertJsonPath('tool.name', 'Alicate Crimpador MC4 Pro');

    $toolId = (int) $createResponse->json('tool.id');
    expect((string) $createResponse->json('tool.thumbnail_url'))->toContain("/api/tools/{$toolId}/thumbnail");

    $tool = Tool::findOrFail($toolId);
    $firstPath = (string) $tool->thumbnail_path;

    expect($tool->thumbnail_disk)->toBe('r2');
    expect($firstPath)->toStartWith('tooling/thumbnails/')->toEndWith('.webp');
    Storage::disk('r2')->assertExists($firstPath);

    $info = getimagesizefromstring(Storage::disk('r2')->get($firstPath));
    expect($info)->toBeArray();
    expect($info[0])->toBe(600);
    expect($info[1])->toBe(600);
    expect($info[2])->toBe(IMAGETYPE_WEBP);

    $thumbResponse = $this->actingAs($user)->get("/api/tools/{$toolId}/thumbnail");
    $thumbResponse->assertOk();
    expect((string) $thumbResponse->headers->get('Content-Type'))->toContain('image/webp');

    // Substituir foto via POST + _method=PUT
    $replaceResponse = $this->actingAs($user)
        ->withHeader('Accept', 'application/json')
        ->post("/api/tools/{$toolId}", [
            '_method' => 'PUT',
            'name' => 'Alicate Crimpador MC4 Pro',
            'category' => 'Ferramentas Manuais',
            'status' => 'available',
            'image' => UploadedFile::fake()->image('alicate-novo.jpg', 500, 900),
        ]);

    $replaceResponse->assertOk();
    $tool->refresh();
    $secondPath = (string) $tool->thumbnail_path;

    expect($secondPath)->not->toBe($firstPath);
    Storage::disk('r2')->assertMissing($firstPath);
    Storage::disk('r2')->assertExists($secondPath);

    // Remover foto
    $removeResponse = $this->actingAs($user)
        ->withHeader('Accept', 'application/json')
        ->post("/api/tools/{$toolId}", [
            '_method' => 'PUT',
            'name' => 'Alicate Crimpador MC4 Pro',
            'category' => 'Ferramentas Manuais',
            'status' => 'available',
            'remove_image' => '1',
        ]);

    $removeResponse->assertOk()
        ->assertJsonPath('tool.thumbnail_url', null);

    $tool->refresh();
    expect($tool->thumbnail_path)->toBeNull();
    Storage::disk('r2')->assertMissing($secondPath);
});

test('endpoint de timeline de movimentacoes das ferramentas retorna retiradas, devolucoes e avarias filtraveis', function () {
    $user = User::factory()->create(['role' => 'administrative']);
    $service = new ToolingService;

    $toolA = $service->createTool([
        'name' => 'Torquímetro 10-60Nm',
        'category' => 'Ferramentas Manuais',
    ]);
    $toolB = $service->createTool([
        'name' => 'Furadeira 18V',
        'category' => 'Ferramentas a Bateria',
    ]);

    $this->actingAs($user);

    $term = $service->issueTerm([
        'requester_name' => 'Marcos Encarregado',
        'destination_type' => 'internal',
        'tool_ids' => [$toolA->id, $toolB->id],
    ]);

    $service->returnTermItem($term->id, $toolA->id, [
        'status' => 'returned_intact',
    ]);

    $service->returnTermItem($term->id, $toolB->id, [
        'status' => 'returned_damaged',
        'damage_notes' => 'Bateria sem carga',
    ]);

    // Todos os eventos (2 retiradas + 1 devolução íntegra + 1 devolução avariada = 4)
    $allResponse = $this->actingAs($user)->getJson('/api/tools/movements');
    $allResponse->assertOk()
        ->assertJsonPath('total', 4);

    // Filtrando apenas pela ferramenta B
    $toolBResponse = $this->actingAs($user)->getJson("/api/tools/movements?tool_id={$toolB->id}");
    $toolBResponse->assertOk()
        ->assertJsonPath('total', 2);

    $typesForB = collect($toolBResponse->json('data'))->pluck('event_type')->all();
    expect($typesForB)->toContain('checkout')->toContain('return_damaged');

    // Filtrando apenas por avarias
    $damagedResponse = $this->actingAs($user)->getJson('/api/tools/movements?event_type=return_damaged');
    $damagedResponse->assertOk()
        ->assertJsonPath('total', 1)
        ->assertJsonPath('data.0.damage_notes', 'Bateria sem carga');
});

test('endpoint de timeline de movimentacoes do almoxarifado retorna entradas e saidas serializadas com filtros', function () {
    $user = User::factory()->create(['role' => 'administrative', 'name' => 'Operador Estoque']);
    $stockService = new InventoryStockService;

    $item = $stockService->createItem([
        'description' => 'Cabo Solar 6mm Vermelho',
        'category' => 'Cabos e Condutores',
        'unit' => 'm',
        'minimum_quantity' => 50,
        'average_unit_cost' => 4.20,
    ]);

    $entryResponse = $this->actingAs($user)->postJson('/api/inventory/movements', [
        'inventory_item_id' => $item->id,
        'type' => 'entry',
        'quantity' => 100,
        'unit_cost' => 4.50,
        'supplier' => 'Distribuidora Solar LTDA',
        'invoice_number' => 'NF-4452',
    ]);

    $entryResponse->assertCreated()
        ->assertJsonPath('movement.type', 'entry')
        ->assertJsonPath('movement.supplier', 'Distribuidora Solar LTDA')
        ->assertJsonPath('movement.user_name', 'Operador Estoque');

    $exitResponse = $this->actingAs($user)->postJson('/api/inventory/movements', [
        'inventory_item_id' => $item->id,
        'type' => 'exit',
        'quantity' => 25,
        'destination_type' => 'other',
        'other_destination_notes' => 'Reposição emergencial manutenção preventiva',
    ]);

    $exitResponse->assertCreated()
        ->assertJsonPath('movement.type', 'exit')
        ->assertJsonPath('movement.other_destination_notes', 'Reposição emergencial manutenção preventiva');

    $timelineResponse = $this->actingAs($user)->getJson("/api/inventory/movements?inventory_item_id={$item->id}");
    $timelineResponse->assertOk()
        ->assertJsonPath('total', 2);

    $onlyExits = $this->actingAs($user)->getJson("/api/inventory/movements?inventory_item_id={$item->id}&type=exit");
    $onlyExits->assertOk()
        ->assertJsonPath('total', 1)
        ->assertJsonPath('data.0.item_description', 'Cabo Solar 6mm Vermelho')
        ->assertJsonPath('data.0.other_destination_notes', 'Reposição emergencial manutenção preventiva');

    expect((float) InventoryItem::findOrFail($item->id)->current_quantity)->toBe(75.0);
});
