<?php

use App\Models\User;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Models\ProjectModuleSetting;
use Inertia\Testing\AssertableInertia as Assert;

test('new projects receive configured default milestones all unchecked and allow per-project additions and removals', function () {
    $user = User::factory()->create(['role' => 'super_admin']);

    // 1. Create a new project without sending checklist -> receives 6 defaults, ALL unchecked (done: false)
    $createRes = $this->actingAs($user)->postJson('/api/projects', [
        'client_name' => 'Usina Checklist Inicial',
        'power_kwp' => 30.0,
        'status' => 'Engenharia',
    ])->assertCreated();

    $checklist = $createRes->json('project.checklist');
    expect($checklist)->toHaveCount(6);
    expect(collect($checklist)->every(fn (array $item): bool => $item['done'] === false))->toBeTrue();

    $projectId = $createRes->json('project.id');

    // 2. Add a custom milestone and remove one inside this project -> logged in activities
    $modifiedChecklist = array_values(array_filter($checklist, fn (array $item): bool => $item['id'] !== 6));
    $modifiedChecklist[] = [
        'id' => 7,
        'title' => 'Reforço estrutural do telhado',
        'stage' => 'Obra',
        'done' => false,
    ];

    $updateRes = $this->actingAs($user)->putJson("/api/projects/{$projectId}", [
        'checklist' => $modifiedChecklist,
    ])->assertSuccessful();

    expect($updateRes->json('project.checklist'))->toHaveCount(6);
    expect($updateRes->json('project.activities.0.description'))
        ->toContain('Marco(s) adicionado(s): "Reforço estrutural do telhado".')
        ->toContain('Marco(s) removido(s): "Comissionamento, testes de isolação e troca do medidor bidirecional".');
});

test('project settings customize kanban columns, migrate projects on rename/delete, customize default checklist, lists and card display', function () {
    $user = User::factory()->create(['role' => 'super_admin']);

    $p1 = $this->actingAs($user)->postJson('/api/projects', [
        'client_name' => 'Usina Renomeada',
        'power_kwp' => 40,
        'status' => 'Engenharia',
    ])->assertCreated()->json('project.id');

    $p2 = $this->actingAs($user)->postJson('/api/projects', [
        'client_name' => 'Usina Reatribuida',
        'power_kwp' => 60,
        'status' => 'Pós-Venda',
    ])->assertCreated()->json('project.id');

    $settingsPayload = [
        'kanban_columns' => [
            [
                'id' => 'Projeto & ART',
                'title' => 'Projeto & ART',
                'subtitle' => 'Documentação técnica',
                'color' => 'sky',
                'progress_percentage' => 20,
            ],
            [
                'id' => 'Vistoria Prévia',
                'title' => 'Vistoria Prévia',
                'subtitle' => 'Levantamento em campo',
                'color' => 'indigo',
                'progress_percentage' => 45,
            ],
            [
                'id' => 'Em Obra',
                'title' => 'Em Obra',
                'subtitle' => 'Montagem',
                'color' => 'primary',
                'progress_percentage' => 75,
            ],
            [
                'id' => 'Concluído',
                'title' => 'Concluído',
                'subtitle' => 'Operando',
                'color' => 'emerald',
                'progress_percentage' => 100,
            ],
        ],
        'default_checklist' => [
            ['id' => 1, 'title' => 'Conferir padrão de entrada', 'stage' => 'Projeto & ART'],
            ['id' => 2, 'title' => 'Aprovar memorial na concessionária', 'stage' => 'Homologação'],
        ],
        'homologation_stages' => ['Triagem', 'Protocolado', 'Homologado'],
        'distributors' => ['CEMIG', 'Energisa MG'],
        'field_teams' => ['Equipe Norte', 'Equipe Sul'],
        'installation_types' => ['Telhado Metálico', 'Solo'],
        'attachment_categories' => ['ART', 'Fotos', 'Outro'],
        'card_display' => [
            'show_uc' => false,
            'show_engineer' => true,
            'show_location' => true,
            'show_progress' => true,
            'show_distributor' => true,
            'show_field_team' => true,
        ],
        'column_renames' => [
            'Engenharia' => 'Projeto & ART',
        ],
        'column_reassignments' => [
            'Pós-Venda' => 'Concluído',
        ],
    ];

    $saveRes = $this->actingAs($user)->putJson('/api/projects/settings', $settingsPayload);
    $saveRes->assertSuccessful()
        ->assertJsonPath('settings.kanban_columns.0.title', 'Projeto & ART')
        ->assertJsonPath('settings.kanban_columns.1.title', 'Vistoria Prévia')
        ->assertJsonPath('settings.card_display.show_uc', false)
        ->assertJsonPath('settings.card_display.show_distributor', true)
        ->assertJsonCount(2, 'settings.default_checklist');

    // Renamed column migrated p1 and deleted column reassigned p2
    expect(Project::findOrFail($p1)->status)->toBe('Projeto & ART');
    expect(Project::findOrFail($p2)->status)->toBe('Concluído');

    // Transition to a brand-new custom column succeeds
    $transitionRes = $this->actingAs($user)->patchJson("/api/projects/{$p1}/status", [
        'status' => 'Vistoria Prévia',
    ]);
    $transitionRes->assertSuccessful()
        ->assertJsonPath('project.status', 'Vistoria Prévia');

    // A brand-new project now inherits the 2 customized default milestones (unchecked) & first custom column
    $p3Res = $this->actingAs($user)->postJson('/api/projects', [
        'client_name' => 'Usina Pós Customização',
        'power_kwp' => 25,
    ])->assertCreated();

    expect($p3Res->json('project.status'))->toBe('Projeto & ART');
    expect($p3Res->json('project.checklist'))->toHaveCount(2);
    expect($p3Res->json('project.checklist.0.title'))->toBe('Conferir padrão de entrada');
    expect($p3Res->json('project.checklist.0.done'))->toBeFalse();
    expect($p3Res->json('project.checklist.1.done'))->toBeFalse();

    // Existing project p1 was NOT overwritten by the new default checklist
    expect(Project::findOrFail($p1)->checklist)->toHaveCount(6);

    // Inertia GET /projects hydrates projectSettings cleanly
    $this->actingAs($user)
        ->get('/projects')
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/ProjectDataGrid')
            ->where('projectSettings.kanban_columns.0.title', 'Projeto & ART')
            ->where('projectSettings.card_display.show_distributor', true)
            ->has('projectSettings.default_checklist', 2)
        );

    expect(ProjectModuleSetting::current()->toFrontendArray()['distributors'])->toBe(['CEMIG', 'Energisa MG']);
});
