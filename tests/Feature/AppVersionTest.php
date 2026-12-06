<?php

use App\Models\User;
use App\Support\AppVersion;
use Illuminate\Support\Facades\Http;

test('prioriza APP_VERSION configurada no ambiente e normaliza prefixo semver', function () {
    config([
        'app.version' => '1.4.0',
        'app.github_repository' => 'grupo-network/solar-premium',
        'app.github_version_lookup' => false,
    ]);

    $resolved = app(AppVersion::class)->resolve(true);

    expect($resolved)->toBe([
        'label' => 'v1.4.0',
        'source' => 'env',
    ]);
});

test('busca dinamicamente a release mais recente no GitHub quando APP_VERSION nao esta definida', function () {
    config([
        'app.version' => null,
        'app.github_repository' => 'grupo-network/solar-premium',
        'app.github_version_lookup' => true,
    ]);

    Http::fake([
        'https://api.github.com/repos/grupo-network/solar-premium/releases/latest' => Http::response([
            'tag_name' => 'v2.1.0',
        ], 200),
    ]);

    $resolved = app(AppVersion::class)->resolve(true);

    expect($resolved)->toBe([
        'label' => 'v2.1.0',
        'source' => 'github_release',
    ]);
});

test('usa a tag mais recente do GitHub quando nao ha release formal publicada', function () {
    config([
        'app.version' => null,
        'app.github_repository' => 'grupo-network/solar-premium',
        'app.github_version_lookup' => true,
    ]);

    Http::fake([
        'https://api.github.com/repos/grupo-network/solar-premium/releases/latest' => Http::response([], 404),
        'https://api.github.com/repos/grupo-network/solar-premium/tags*' => Http::response([
            ['name' => 'v1.0.2'],
        ], 200),
    ]);

    $resolved = app(AppVersion::class)->resolve(true);

    expect($resolved)->toBe([
        'label' => 'v1.0.2',
        'source' => 'github_tag',
    ]);
});

test('compartilha appVersion nas props globais do Inertia sem link externo', function () {
    $user = User::factory()->create(['role' => 'super_admin']);

    config([
        'app.version' => 'v1.8.3',
        'app.github_repository' => 'grupo-network/solar-premium',
        'app.github_version_lookup' => false,
    ]);

    $response = $this->actingAs($user)->get('/dashboard');

    $response->assertOk();
    $props = $response->original->getData()['page']['props'];

    expect($props['appVersion'])->toBe([
        'label' => 'v1.8.3',
        'source' => 'env',
    ]);
});
