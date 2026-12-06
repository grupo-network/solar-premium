<?php

use App\Enums\TeamRole;
use App\Models\Team;
use App\Models\TeamInvitation;
use App\Models\User;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Projects\Models\Project;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $response = $this
        ->actingAs($user)
        ->get(route('dashboard'));

    $response->assertOk();
});

test('dashboard includes pending invitations for the authenticated user', function () {
    $owner = User::factory()->create(['name' => 'Taylor Otwell']);
    $invitedUser = User::factory()->create(['email' => 'invited@example.com']);
    $team = Team::factory()->create(['name' => 'Laravel Team']);

    $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);

    $invitation = TeamInvitation::factory()->create([
        'team_id' => $team->id,
        'email' => 'invited@example.com',
        'invited_by' => $owner->id,
    ]);

    $response = $this
        ->actingAs($invitedUser)
        ->get(route('dashboard'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard')
        ->has('pendingInvitations', 1)
        ->where('pendingInvitations.0.code', $invitation->code)
        ->where('pendingInvitations.0.inviterName', 'Taylor Otwell')
        ->where('pendingInvitations.0.team.name', 'Laravel Team')
        ->where('pendingInvitations.0.team.slug', $team->slug)
        ->missing('pendingInvitations.0.teamName'),
    );
});

test('dashboard does not include accepted invitations', function () {
    $owner = User::factory()->create();
    $invitedUser = User::factory()->create(['email' => 'invited@example.com']);
    $team = Team::factory()->create();

    $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);

    TeamInvitation::factory()->accepted()->create([
        'team_id' => $team->id,
        'email' => 'invited@example.com',
        'invited_by' => $owner->id,
    ]);

    $response = $this
        ->actingAs($invitedUser)
        ->get(route('dashboard'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard')
        ->has('pendingInvitations', 0),
    );
});

test('dashboard excludes expired invitations without deleting them', function () {
    $owner = User::factory()->create();
    $invitedUser = User::factory()->create(['email' => 'invited@example.com']);
    $team = Team::factory()->create();

    $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);

    $invitation = TeamInvitation::factory()->expired()->create([
        'team_id' => $team->id,
        'email' => 'invited@example.com',
        'invited_by' => $owner->id,
    ]);

    $response = $this
        ->actingAs($invitedUser)
        ->get(route('dashboard'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard')
        ->has('pendingInvitations', 0),
    );

    $this->assertDatabaseHas('team_invitations', [
        'id' => $invitation->id,
    ]);
});

test('dashboard does not include or delete other users invitations', function () {
    $owner = User::factory()->create();
    $invitedUser = User::factory()->create(['email' => 'invited@example.com']);
    $team = Team::factory()->create();

    $team->members()->attach($owner, ['role' => TeamRole::Owner->value]);

    $invitation = TeamInvitation::factory()->expired()->create([
        'team_id' => $team->id,
        'email' => 'someone@example.com',
        'invited_by' => $owner->id,
    ]);

    $response = $this
        ->actingAs($invitedUser)
        ->get(route('dashboard'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard')
        ->has('pendingInvitations', 0),
    );

    $this->assertDatabaseHas('team_invitations', [
        'id' => $invitation->id,
    ]);
});

test('dashboard calcula metricas reais excluindo usinas arquivadas e oportunidades perdidas ou arquivadas', function () {
    $user = User::factory()->create(['role' => 'super_admin']);

    // Usina ativa com checklist 50% concluído
    Project::create([
        'code' => 'USI-DASH-01',
        'client_name' => 'Usina Ativa',
        'power_kwp' => 120.5,
        'status' => 'Em Obra',
        'is_archived' => false,
        'checklist' => [
            ['id' => 1, 'title' => 'Etapa 1', 'stage' => 'Engenharia', 'done' => true],
            ['id' => 2, 'title' => 'Etapa 2', 'stage' => 'Obra', 'done' => false],
        ],
    ]);

    // Usina arquivada com 100% concluído (não deve entrar nos cálculos)
    Project::create([
        'code' => 'USI-DASH-02',
        'client_name' => 'Usina Arquivada',
        'power_kwp' => 500.0,
        'status' => 'Concluído',
        'is_archived' => true,
        'checklist' => [
            ['id' => 1, 'title' => 'Etapa 1', 'stage' => 'Grid', 'done' => true],
        ],
    ]);

    // Oportunidade ativa em negociação (entra na contagem e no pipeline kWp)
    Opportunity::create([
        'code' => 'CRM-DASH-01',
        'title' => 'Cliente Ativo',
        'client_name' => 'Cliente Ativo',
        'stage' => 'Negociação',
        'status' => 'Em Aberto',
        'estimated_kwp' => 45.0,
        'estimated_value' => 180000,
        'is_archived' => false,
    ]);

    // Oportunidade com Contrato Assinado (ativa, mas fora de "em negociação")
    Opportunity::create([
        'code' => 'CRM-DASH-02',
        'title' => 'Cliente Fechado',
        'client_name' => 'Cliente Fechado',
        'stage' => 'Contrato Assinado',
        'status' => 'Ganho',
        'estimated_kwp' => 90.0,
        'estimated_value' => 350000,
        'is_archived' => false,
    ]);

    // Oportunidade Perdida (não entra em ativas nem em negociação)
    Opportunity::create([
        'code' => 'CRM-DASH-03',
        'title' => 'Cliente Perdido',
        'client_name' => 'Cliente Perdido',
        'stage' => 'Perdido',
        'status' => 'Perdido',
        'estimated_kwp' => 60.0,
        'estimated_value' => 200000,
        'is_archived' => false,
    ]);

    // Oportunidade Arquivada (não entra em nada)
    Opportunity::create([
        'code' => 'CRM-DASH-04',
        'title' => 'Cliente Arquivado',
        'client_name' => 'Cliente Arquivado',
        'stage' => 'Proposta Enviada',
        'status' => 'Em Aberto',
        'estimated_kwp' => 80.0,
        'estimated_value' => 300000,
        'is_archived' => true,
    ]);

    $response = $this->actingAs($user)->get(route('dashboard'));
    $response->assertOk();

    $stats = $response->original->getData()['page']['props']['stats'];

    expect($stats['projectsCount'])->toBe(1);
    expect((float) $stats['totalPowerKwp'])->toBe(120.5);
    expect((float) $stats['avgMilestoneProgress'])->toBe(50.0);
    expect($stats['opportunitiesCount'])->toBe(2);
    expect((float) $stats['pipelineKwp'])->toBe(45.0);
});
