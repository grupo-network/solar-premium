<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('guests cannot view user management screen and are redirected to login', function () {
    $response = $this->get('/users');

    $response->assertRedirect('/login');
});

test('authenticated user can view user management screen with inertia props', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($admin)->get('/users');

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Index')
        ->has('users')
        ->has('stats')
        ->has('filters')
        ->has('availableRoles')
        ->has('availableModules')
    );
});

test('super admin can create a new user with hashed password and role', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($admin)->post('/users', [
        'name' => 'Engenheiro Carlos Silva',
        'email' => 'carlos.silva@solarpremium.com.br',
        'password' => 'SenhaSegura#2026',
        'role' => 'engineer',
        'phone' => '(11) 98765-4321',
        'is_active' => true,
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('users', [
        'email' => 'carlos.silva@solarpremium.com.br',
        'role' => 'engineer',
        'phone' => '(11) 98765-4321',
        'is_active' => true,
    ]);

    $newUser = User::where('email', 'carlos.silva@solarpremium.com.br')->first();
    expect(Hash::check('SenhaSegura#2026', $newUser->password))->toBeTrue();
    expect($newUser->role)->toBe('engineer');
});

test('creating user validates required fields, email uniqueness, and valid role', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $existing = User::factory()->create(['email' => 'existente@solarpremium.com.br']);

    $response = $this->actingAs($admin)->post('/users', [
        'name' => '',
        'email' => 'existente@solarpremium.com.br',
        'password' => '123',
        'role' => 'cargo_invalido',
    ]);

    $response->assertSessionHasErrors(['name', 'email', 'password', 'role']);
});

test('super admin can update an existing user details and role', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $user = User::factory()->create([
        'name' => 'Nome Antigo',
        'role' => 'member',
        'is_active' => true,
    ]);

    $response = $this->actingAs($admin)->put("/users/{$user->id}", [
        'name' => 'Nome Atualizado',
        'email' => $user->email,
        'role' => 'commercial',
        'phone' => '(11) 91234-5678',
        'is_active' => false,
    ]);

    $response->assertRedirect();

    $user->refresh();
    expect($user->name)->toBe('Nome Atualizado');
    expect($user->role)->toBe('commercial');
    expect($user->phone)->toBe('(11) 91234-5678');
    expect($user->is_active)->toBeFalse();
});

test('super admin can delete another user from the platform', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);
    $user = User::factory()->create();

    $response = $this->actingAs($admin)->delete("/users/{$user->id}");

    $response->assertRedirect();
    $this->assertDatabaseMissing('users', ['id' => $user->id]);
});

test('user cannot delete their own authenticated account', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);

    $response = $this->actingAs($admin)->delete("/users/{$admin->id}");

    $response->assertSessionHasErrors('user');
    $this->assertDatabaseHas('users', ['id' => $admin->id]);
});

test('super admin can create and update user with multiple roles and granular module checkboxes', function () {
    $admin = User::factory()->create(['role' => 'super_admin']);

    $createResponse = $this->actingAs($admin)->post('/users', [
        'name' => 'Gestora Híbrida',
        'email' => 'hibrida@solarpremium.com.br',
        'password' => 'SenhaSegura#2026',
        'roles' => ['commercial', 'administrative'],
        'allowed_modules' => ['dashboard', 'crm', 'inventory'],
        'is_active' => true,
    ]);

    $createResponse->assertRedirect();

    $created = User::where('email', 'hibrida@solarpremium.com.br')->firstOrFail();
    expect($created->roles)->toBe(['commercial', 'administrative']);
    expect($created->allowed_modules)->toBe(['dashboard', 'crm', 'inventory']);

    $updateResponse = $this->actingAs($admin)->put("/users/{$created->id}", [
        'name' => 'Gestora Híbrida Atualizada',
        'email' => $created->email,
        'roles' => ['engineer'],
        'allowed_modules' => ['dashboard', 'projects', 'tools'],
        'is_active' => true,
    ]);

    $updateResponse->assertRedirect();

    $created->refresh();
    expect($created->roles)->toBe(['engineer']);
    expect($created->allowed_modules)->toBe(['dashboard', 'projects', 'tools']);
});

test('user listing converts created_at timestamp from UTC to America/Sao_Paulo timezone', function () {
    $admin = User::factory()->create([
        'role' => 'super_admin',
        'created_at' => '2026-11-26 23:15:00',
        'updated_at' => '2026-11-26 23:15:00',
    ]);

    $response = $this->actingAs($admin)->get('/users');

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Admin/Users/Index')
        ->where('users.0.id', $admin->id)
        ->where('users.0.created_at', '26/11/2026 20:15')
        ->where('users.0.created_at_iso', $admin->created_at->toIso8601String())
    );
});

test('user search is case-insensitive and accent-insensitive', function () {
    $admin = User::factory()->create([
        'name' => 'Administrador Principal',
        'role' => 'super_admin',
    ]);
    $joao = User::factory()->create([
        'name' => 'João Átila Conceição',
        'email' => 'Joao.Conceicao@EmpresaSolar.com.br',
        'role' => 'engineer',
    ]);
    User::factory()->create([
        'name' => 'Mariana Costa',
        'email' => 'mariana@solarpremium.com.br',
        'role' => 'commercial',
    ]);

    foreach (['joao', 'JOÃO', 'CONCEICAO', 'átila', 'atila', 'EMPRESASOLAR.COM'] as $term) {
        $response = $this->actingAs($admin)->get('/users?search='.urlencode($term));

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Users/Index')
            ->has('users', 1)
            ->where('users.0.id', $joao->id)
        );
    }
});
