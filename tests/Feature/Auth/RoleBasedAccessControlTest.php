<?php

use App\Models\User;

test('super admin has full access to all system modules and user management', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $this->actingAs($superAdmin)->get('/users')->assertOk();
    $this->actingAs($superAdmin)->get('/crm')->assertOk();
    $this->actingAs($superAdmin)->get('/projects')->assertOk();
    $this->actingAs($superAdmin)->get('/engineering/homologation')->assertNotFound();
    $this->actingAs($superAdmin)->get('/construction/rdo')->assertOk();
    $this->actingAs($superAdmin)->get('/inventory')->assertOk();
    $this->actingAs($superAdmin)->get('/tools')->assertOk();
    $this->actingAs($superAdmin)->get('/maintenance')->assertOk();
});

test('commercial user can access crm and projects, and is redirected to an allowed module when visiting unauthorized urls', function () {
    $commercial = User::factory()->create(['role' => 'commercial']);

    // Módulos permitidos
    $this->actingAs($commercial)->get('/crm')->assertOk();
    $this->actingAs($commercial)->get('/projects')->assertOk();
    $this->actingAs($commercial)->get('/dashboard')->assertOk();

    // Navegação web para módulos bloqueados redireciona ao primeiro módulo acessível
    $this->actingAs($commercial)->get('/users')->assertRedirect('/dashboard');
    $this->actingAs($commercial)->get('/inventory')->assertRedirect('/dashboard');
    $this->actingAs($commercial)->get('/tools')->assertRedirect('/dashboard');

    // Requisições JSON ou de mutação continuam retornando 403 Forbidden
    $this->actingAs($commercial)->getJson('/users')->assertForbidden();
    $this->actingAs($commercial)->post('/users', ['name' => 'Teste'])->assertForbidden();
});

test('engineer user can access engineering modules, and is redirected when visiting commercial or user management', function () {
    $engineer = User::factory()->create(['role' => 'engineer']);

    // Módulos permitidos
    $this->actingAs($engineer)->get('/projects')->assertOk();
    $this->actingAs($engineer)->get('/construction/rdo')->assertOk();
    $this->actingAs($engineer)->get('/maintenance')->assertOk();

    // Módulos bloqueados redirecionam ao primeiro módulo permitido
    $this->actingAs($engineer)->get('/users')->assertRedirect('/dashboard');
    $this->actingAs($engineer)->get('/crm')->assertRedirect('/dashboard');
    $this->actingAs($engineer)->get('/inventory')->assertRedirect('/dashboard');
});

test('administrative user can access inventory and tools, and is redirected when visiting crm or users', function () {
    $adminUser = User::factory()->create(['role' => 'administrative']);

    // Módulos permitidos
    $this->actingAs($adminUser)->get('/inventory')->assertOk();
    $this->actingAs($adminUser)->get('/tools')->assertOk();

    // Módulos bloqueados redirecionam ao primeiro módulo permitido
    $this->actingAs($adminUser)->get('/users')->assertRedirect('/dashboard');
    $this->actingAs($adminUser)->get('/crm')->assertRedirect('/dashboard');
});

test('field operator user can access rdo and maintenance, and is redirected when visiting administrative or crm', function () {
    $operator = User::factory()->create(['role' => 'field_operator']);

    // Módulos permitidos
    $this->actingAs($operator)->get('/construction/rdo')->assertOk();
    $this->actingAs($operator)->get('/maintenance')->assertOk();

    // Módulos bloqueados redirecionam ao primeiro módulo permitido
    $this->actingAs($operator)->get('/crm')->assertRedirect('/dashboard');
    $this->actingAs($operator)->get('/inventory')->assertRedirect('/dashboard');
    $this->actingAs($operator)->get('/users')->assertRedirect('/dashboard');
});

test('standard member user can access dashboard, and is redirected when visiting operational modules', function () {
    $member = User::factory()->create(['role' => 'member']);

    $this->actingAs($member)->get('/dashboard')->assertOk();

    $this->actingAs($member)->get('/users')->assertRedirect('/dashboard');
    $this->actingAs($member)->get('/crm')->assertRedirect('/dashboard');
    $this->actingAs($member)->get('/inventory')->assertRedirect('/dashboard');
});

test('inactive user is logged out and redirected to login', function () {
    $inactive = User::factory()->create([
        'role' => 'engineer',
        'is_active' => false,
    ]);

    $response = $this->actingAs($inactive)->get('/dashboard');

    $response->assertRedirect('/login');
    $this->assertGuest();
});

test('legacy team slug url redirects 301 to clean url without team name in url', function () {
    $superAdmin = User::factory()->create(['role' => 'super_admin']);

    $responseUsers = $this->actingAs($superAdmin)->get('/paulo-henrique-gavilaness-team/users');
    $responseUsers->assertStatus(301);
    $responseUsers->assertRedirect('/users');

    $responseDashboard = $this->actingAs($superAdmin)->get('/paulo-henrique-gavilaness-team/dashboard');
    $responseDashboard->assertStatus(301);
    $responseDashboard->assertRedirect('/dashboard');
});

test('user with multiple roles and custom allowed modules obeys checkbox permissions and redirects on blocked urls', function () {
    $user = User::factory()->create([
        'role' => 'commercial',
        'roles' => ['commercial', 'administrative'],
        'allowed_modules' => ['crm', 'inventory'],
    ]);

    $this->actingAs($user)->get('/crm')->assertOk();
    $this->actingAs($user)->get('/inventory')->assertOk();

    // Raiz e módulos desmarcados redirecionam automaticamente para o primeiro módulo acessível (/crm)
    $this->actingAs($user)->get('/')->assertRedirect('/crm');
    $this->actingAs($user)->get('/dashboard')->assertRedirect('/crm');
    $this->actingAs($user)->get('/projects')->assertRedirect('/crm');
    $this->actingAs($user)->get('/tools')->assertRedirect('/crm');
    $this->actingAs($user)->get('/users')->assertRedirect('/crm');
});

test('user without dashboard access is redirected to first allowed module on dashboard visit and after login', function () {
    $operator = User::factory()->create([
        'role' => 'field_operator',
        'roles' => ['field_operator'],
        'allowed_modules' => ['construction_rdo'],
        'password' => bcrypt('password'),
    ]);

    $this->actingAs($operator)->get('/dashboard')->assertRedirect('/construction/rdo');
    $this->actingAs($operator)->get('/crm')->assertRedirect('/construction/rdo');
    $this->actingAs($operator)->get('/construction/rdo')->assertOk();

    auth()->logout();

    $loginResponse = $this->post('/login', [
        'email' => $operator->email,
        'password' => 'password',
    ]);

    $loginResponse->assertRedirect('/construction/rdo');
});

test('user with zero allowed modules receives 403 instead of entering a redirect loop', function () {
    $blocked = User::factory()->create([
        'role' => 'member',
        'roles' => ['member'],
        'allowed_modules' => [],
    ]);

    $this->actingAs($blocked)->get('/dashboard')->assertForbidden();
    $this->actingAs($blocked)->get('/crm')->assertForbidden();
});
