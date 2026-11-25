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

test('commercial user can access crm and projects, but is blocked from unauthorized modules with 403', function () {
    $commercial = User::factory()->create(['role' => 'commercial']);

    // Módulos permitidos
    $this->actingAs($commercial)->get('/crm')->assertOk();
    $this->actingAs($commercial)->get('/projects')->assertOk();
    $this->actingAs($commercial)->get('/dashboard')->assertOk();

    // Módulos bloqueados (403 Forbidden)
    $this->actingAs($commercial)->get('/users')->assertForbidden();
    $this->actingAs($commercial)->get('/inventory')->assertForbidden();
    $this->actingAs($commercial)->get('/tools')->assertForbidden();
});

test('engineer user can access engineering modules, but is blocked from commercial and user management', function () {
    $engineer = User::factory()->create(['role' => 'engineer']);

    // Módulos permitidos
    $this->actingAs($engineer)->get('/projects')->assertOk();
    $this->actingAs($engineer)->get('/construction/rdo')->assertOk();
    $this->actingAs($engineer)->get('/maintenance')->assertOk();

    // Módulos bloqueados (403 Forbidden)
    $this->actingAs($engineer)->get('/users')->assertForbidden();
    $this->actingAs($engineer)->get('/crm')->assertForbidden();
    $this->actingAs($engineer)->get('/inventory')->assertForbidden();
});

test('administrative user can access inventory and tools, but is blocked from crm and users', function () {
    $adminUser = User::factory()->create(['role' => 'administrative']);

    // Módulos permitidos
    $this->actingAs($adminUser)->get('/inventory')->assertOk();
    $this->actingAs($adminUser)->get('/tools')->assertOk();

    // Módulos bloqueados (403 Forbidden)
    $this->actingAs($adminUser)->get('/users')->assertForbidden();
    $this->actingAs($adminUser)->get('/crm')->assertForbidden();
});

test('field operator user can access rdo and maintenance, but is blocked from administrative and crm', function () {
    $operator = User::factory()->create(['role' => 'field_operator']);

    // Módulos permitidos
    $this->actingAs($operator)->get('/construction/rdo')->assertOk();
    $this->actingAs($operator)->get('/maintenance')->assertOk();

    // Módulos bloqueados (403 Forbidden)
    $this->actingAs($operator)->get('/crm')->assertForbidden();
    $this->actingAs($operator)->get('/inventory')->assertForbidden();
    $this->actingAs($operator)->get('/users')->assertForbidden();
});

test('standard member user can access dashboard, but is blocked from operational modules', function () {
    $member = User::factory()->create(['role' => 'member']);

    $this->actingAs($member)->get('/dashboard')->assertOk();

    $this->actingAs($member)->get('/users')->assertForbidden();
    $this->actingAs($member)->get('/crm')->assertForbidden();
    $this->actingAs($member)->get('/inventory')->assertForbidden();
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

test('user with multiple roles and custom allowed modules obeys checkbox permissions', function () {
    $user = User::factory()->create([
        'role' => 'commercial',
        'roles' => ['commercial', 'administrative'],
        'allowed_modules' => ['dashboard', 'crm', 'inventory'],
    ]);

    $this->actingAs($user)->get('/dashboard')->assertOk();
    $this->actingAs($user)->get('/crm')->assertOk();
    $this->actingAs($user)->get('/inventory')->assertOk();

    // Módulos desmarcados nos checkboxes permanecem bloqueados
    $this->actingAs($user)->get('/projects')->assertForbidden();
    $this->actingAs($user)->get('/tools')->assertForbidden();
    $this->actingAs($user)->get('/users')->assertForbidden();
});

test('user without dashboard access is blocked on dashboard and redirected to first allowed module after login', function () {
    $operator = User::factory()->create([
        'role' => 'field_operator',
        'roles' => ['field_operator'],
        'allowed_modules' => ['construction_rdo'],
        'password' => bcrypt('password'),
    ]);

    $this->actingAs($operator)->get('/dashboard')->assertForbidden();
    $this->actingAs($operator)->get('/construction/rdo')->assertOk();

    auth()->logout();

    $loginResponse = $this->post('/login', [
        'email' => $operator->email,
        'password' => 'password',
    ]);

    $loginResponse->assertRedirect('/construction/rdo');
});
