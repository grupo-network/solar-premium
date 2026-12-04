<?php

use App\Modules\Crm\Models\CommercialProposal;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Tooling\Models\Tool;
use App\Support\CloudflareR2StorageService;
use Illuminate\Http\RedirectResponse;

test('thumbnails de insumos e ferramentas apontam direto para R2_PUBLIC_URL quando configurado', function () {
    config([
        'filesystems.disks.r2.url' => 'https://cdn.solarpremium.com.br/',
    ]);

    $item = InventoryItem::create([
        'description' => 'Módulo 550W Monocristalino',
        'category' => 'Módulos Fotovoltaicos',
        'unit' => 'un',
        'current_quantity' => 10,
        'minimum_quantity' => 2,
        'average_unit_cost' => 620.0,
        'thumbnail_disk' => 'r2',
        'thumbnail_path' => 'inventory/thumbnails/modulo-550w.webp',
    ]);

    $tool = Tool::create([
        'name' => 'Alicate Amperímetro Fluke',
        'category' => 'Instrumentos de Medição',
        'status' => 'available',
        'thumbnail_disk' => 'r2',
        'thumbnail_path' => 'tooling/thumbnails/alicate-fluke.webp',
    ]);

    expect($item->thumbnailUrl())
        ->toStartWith('https://cdn.solarpremium.com.br/inventory/thumbnails/modulo-550w.webp?v=');

    expect($tool->thumbnailUrl())
        ->toStartWith('https://cdn.solarpremium.com.br/tooling/thumbnails/alicate-fluke.webp?v=');
});

test('streamResponse redireciona ativos inline para R2_PUBLIC_URL com Cache-Control sem round-trip HEAD', function () {
    config([
        'filesystems.disks.r2.url' => 'https://cdn.solarpremium.com.br',
    ]);

    $service = app(CloudflareR2StorageService::class);

    $response = $service->streamResponse(
        'r2',
        'inventory/thumbnails/cabo-solar.webp',
        'insumo-1.webp',
        'image/webp',
        true
    );

    expect($response)->toBeInstanceOf(RedirectResponse::class);
    expect($response->getTargetUrl())->toBe('https://cdn.solarpremium.com.br/inventory/thumbnails/cabo-solar.webp');
    expect((string) $response->headers->get('Cache-Control'))->toContain('max-age=3600');
});

test('impressao de proposta comercial nao emite tags img quebradas quando proposal-assets nao existem', function () {
    $opportunity = Opportunity::create([
        'code' => 'CRM-2026-888',
        'title' => 'Cliente Teste Proposta',
        'client_name' => 'Cliente Teste Proposta',
        'city' => 'São Paulo',
        'state' => 'SP',
        'stage' => 'Proposta',
    ]);

    $proposal = CommercialProposal::create([
        'opportunity_id' => $opportunity->id,
        'code' => 'PROP-2026-888',
        'option_name' => 'Opção Principal 10.5 kWp',
        'system_kwp' => 10.5,
        'estimated_monthly_generation_kwh' => 1260,
        'module_count' => 18,
        'inverter_count' => 1,
        'total_amount' => 35000.0,
        'status' => 'rascunho',
    ]);

    $response = $this->get("/crm/opportunities/{$opportunity->id}/proposals/{$proposal->id}/print");

    $response->assertOk();

    if (! is_dir(public_path('proposal-assets'))) {
        $response->assertDontSee('src="/proposal-assets/', false);
        $response->assertSee('asset-is-fallback', false);
    }
});

test('robots.txt bloqueia rastreamento de bots no ERP privado', function () {
    $robots = (string) file_get_contents(public_path('robots.txt'));

    expect($robots)->toContain('User-agent: *');
    expect($robots)->toContain('Disallow: /');
});
