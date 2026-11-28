<?php

use App\Models\User;
use App\Modules\Inventory\Models\InventoryItem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

function generateTestJpegBytes(int $width, int $height): string
{
    $img = imagecreatetruecolor($width, $height);
    $bg = imagecolorallocate($img, 245, 130, 32);
    imagefilledrectangle($img, 0, 0, $width, $height, $bg);

    ob_start();
    imagejpeg($img, null, 90);
    $bytes = (string) ob_get_clean();
    unset($img);

    return $bytes;
}

test('upload de imagem no cadastro de insumo converte para WebP 600x600 e entrega na rota de thumbnail', function () {
    Storage::fake('r2');

    $user = User::factory()->create(['role' => 'administrative']);
    $upload = UploadedFile::fake()->image('cabo-solar.png', 1200, 800);

    $response = $this->actingAs($user)
        ->withHeader('Accept', 'application/json')
        ->post('/api/inventory/items', [
            'description' => 'Cabo Solar 6mm Preto com Foto',
            'category' => 'Cabos e Condutores',
            'unit' => 'm',
            'minimum_quantity' => 50,
            'average_unit_cost' => 4.80,
            'image' => $upload,
        ]);

    $response->assertCreated()
        ->assertJsonPath('item.description', 'Cabo Solar 6mm Preto com Foto');

    $itemId = (int) $response->json('item.id');
    $thumbnailUrl = (string) $response->json('item.thumbnail_url');

    expect($thumbnailUrl)->toContain("/api/inventory/items/{$itemId}/thumbnail");

    $item = InventoryItem::findOrFail($itemId);
    expect($item->thumbnail_disk)->toBe('r2');
    expect($item->thumbnail_path)->toEndWith('.webp');
    Storage::disk('r2')->assertExists($item->thumbnail_path);

    $storedBytes = Storage::disk('r2')->get($item->thumbnail_path);
    $imageInfo = getimagesizefromstring($storedBytes);

    expect($imageInfo)->toBeArray();
    expect($imageInfo[0])->toBe(600);
    expect($imageInfo[1])->toBe(600);
    expect($imageInfo[2])->toBe(IMAGETYPE_WEBP);

    $thumbResponse = $this->actingAs($user)->get("/api/inventory/items/{$itemId}/thumbnail");
    $thumbResponse->assertOk();
    expect((string) $thumbResponse->headers->get('Content-Type'))->toContain('image/webp');
});

test('atualizar ou remover imagem do insumo substitui e limpa arquivo anterior no storage', function () {
    Storage::fake('r2');

    $user = User::factory()->create(['role' => 'administrative']);

    $createResponse = $this->actingAs($user)
        ->withHeader('Accept', 'application/json')
        ->post('/api/inventory/items', [
            'description' => 'Inversor String 5kW',
            'category' => 'Inversores e Otimizadores',
            'unit' => 'un',
            'minimum_quantity' => 2,
            'average_unit_cost' => 3200.00,
            'image' => UploadedFile::fake()->image('original.jpg', 900, 600),
        ]);

    $createResponse->assertCreated();
    $item = InventoryItem::findOrFail((int) $createResponse->json('item.id'));
    $firstPath = (string) $item->thumbnail_path;
    Storage::disk('r2')->assertExists($firstPath);

    // Substituir por imagem vertical (400x900) via POST + _method=PUT
    $updateResponse = $this->actingAs($user)
        ->withHeader('Accept', 'application/json')
        ->post("/api/inventory/items/{$item->id}", [
            '_method' => 'PUT',
            'description' => 'Inversor String 5kW Atualizado',
            'category' => 'Inversores e Otimizadores',
            'unit' => 'un',
            'minimum_quantity' => 3,
            'average_unit_cost' => 3300.00,
            'image' => UploadedFile::fake()->image('nova.png', 400, 900),
        ]);

    $updateResponse->assertOk();
    $item->refresh();
    $secondPath = (string) $item->thumbnail_path;

    expect($secondPath)->not->toBe($firstPath);
    Storage::disk('r2')->assertMissing($firstPath);
    Storage::disk('r2')->assertExists($secondPath);

    $imageInfo = getimagesizefromstring(Storage::disk('r2')->get($secondPath));
    expect($imageInfo[0])->toBe(600);
    expect($imageInfo[1])->toBe(600);
    expect($imageInfo[2])->toBe(IMAGETYPE_WEBP);

    // Remover thumbnail existente
    $removeResponse = $this->actingAs($user)
        ->withHeader('Accept', 'application/json')
        ->post("/api/inventory/items/{$item->id}", [
            '_method' => 'PUT',
            'description' => 'Inversor String 5kW Atualizado',
            'category' => 'Inversores e Otimizadores',
            'unit' => 'un',
            'minimum_quantity' => 3,
            'average_unit_cost' => 3300.00,
            'remove_image' => '1',
        ]);

    $removeResponse->assertOk()
        ->assertJsonPath('item.thumbnail_url', null);

    $item->refresh();
    expect($item->thumbnail_path)->toBeNull();
    Storage::disk('r2')->assertMissing($secondPath);
});

test('importacao de planilha baixa links de imagem, converte em WebP 600x600 e tolera links quebrados sem abortar lote', function () {
    Storage::fake('r2');

    $jpegBytes = generateTestJpegBytes(1000, 500);

    Http::fake([
        'https://cdn.example.com/disjuntor.jpg' => Http::response($jpegBytes, 200, [
            'Content-Type' => 'image/jpeg',
        ]),
        'https://cdn.example.com/quebrado.jpg' => Http::response('Not Found', 404),
    ]);

    $user = User::factory()->create(['role' => 'administrative']);

    $response = $this->actingAs($user)->postJson('/api/inventory/import', [
        'items' => [
            [
                'description' => 'Disjuntor DC 32A Importado',
                'category' => 'Disjuntores e Proteção',
                'unit' => 'un',
                'current_quantity' => 18,
                'minimum_quantity' => 10,
                'average_unit_cost' => 59.90,
                'image_url' => 'https://cdn.example.com/disjuntor.jpg',
            ],
            [
                'description' => 'Conector MC4 Link Quebrado',
                'category' => 'Conectores e Terminais',
                'unit' => 'un',
                'current_quantity' => 100,
                'minimum_quantity' => 30,
                'average_unit_cost' => 4.20,
                'image_url' => 'https://cdn.example.com/quebrado.jpg',
            ],
        ],
    ]);

    $response->assertOk()
        ->assertJsonPath('imported_count', 2)
        ->assertJsonPath('images_imported_count', 1);

    expect($response->json('image_warnings'))->toHaveCount(1);

    $withPhoto = InventoryItem::where('description', 'Disjuntor DC 32A Importado')->firstOrFail();
    expect($withPhoto->thumbnail_source_url)->toBe('https://cdn.example.com/disjuntor.jpg');
    expect($withPhoto->thumbnail_path)->toEndWith('.webp');
    Storage::disk('r2')->assertExists($withPhoto->thumbnail_path);

    $info = getimagesizefromstring(Storage::disk('r2')->get($withPhoto->thumbnail_path));
    expect($info[0])->toBe(600);
    expect($info[1])->toBe(600);
    expect($info[2])->toBe(IMAGETYPE_WEBP);

    $withoutPhoto = InventoryItem::where('description', 'Conector MC4 Link Quebrado')->firstOrFail();
    expect($withoutPhoto->thumbnail_path)->toBeNull();
    expect((float) $withoutPhoto->current_quantity)->toBe(100.0);
});

test('bloqueia URLs privadas ou locais por protecao anti-SSRF no upload por link', function () {
    Storage::fake('r2');

    $user = User::factory()->create(['role' => 'administrative']);

    $response = $this->actingAs($user)->postJson('/api/inventory/items', [
        'description' => 'Teste SSRF',
        'category' => 'Outros',
        'unit' => 'un',
        'image_url' => 'http://127.0.0.1/segredo.png',
    ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['image_url']);
});
