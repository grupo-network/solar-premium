<?php

use App\Models\User;
use App\Modules\Projects\Models\Project;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('projects store saves typed responsible engineer name instead of creator and logs creation activity', function () {
    $creator = User::factory()->create([
        'name' => 'Paulo Gestor',
        'role' => 'admin',
    ]);

    $response = $this->actingAs($creator)->postJson('/api/projects', [
        'client_name' => 'Cerâmica São Bento',
        'responsible_engineer_name' => 'Eng. Mariana Costa',
        'power_kwp' => 75.5,
        'consumer_unit_code' => 'UC-99112233',
        'city' => 'Ribeirão Preto',
        'state' => 'sp',
        'status' => 'Engenharia',
    ]);

    $response->assertCreated()
        ->assertJsonPath('project.responsible_engineer_name', 'Eng. Mariana Costa')
        ->assertJsonPath('project.responsible_engineer.name', 'Eng. Mariana Costa')
        ->assertJsonCount(1, 'project.activities')
        ->assertJsonPath('project.activities.0.type', 'system')
        ->assertJsonPath('project.activities.0.author', 'Paulo Gestor');

    expect($response->json('project.activities.0.description'))
        ->toContain('cadastrada na etapa Engenharia')
        ->toContain('Eng. Mariana Costa');

    expect($response->json('project.activities.0.created_at_iso'))->not->toBeEmpty();
});

test('projects record real history entries for edits, stage changes, manual logs, and attachments without duplicates', function () {
    Storage::fake('local');
    config(['filesystems.disks.r2.key' => null]);

    $user = User::factory()->create([
        'name' => 'Carlos Engenharia',
        'role' => 'super_admin',
    ]);

    $createRes = $this->actingAs($user)->postJson('/api/projects', [
        'client_name' => 'Usina Horizonte',
        'responsible_engineer_name' => 'Eng. Roberto Lima',
        'power_kwp' => 50,
        'city' => 'Campinas',
        'state' => 'SP',
        'status' => 'Engenharia',
        'checklist' => [
            ['id' => 1, 'title' => 'Vistoria técnica', 'stage' => 'Engenharia', 'done' => false],
        ],
    ])->assertCreated();

    $projectId = $createRes->json('project.id');

    // 1. Update multiple fields -> single edit activity summarizing all real changes
    $updateRes = $this->actingAs($user)->putJson("/api/projects/{$projectId}", [
        'client_name' => 'Usina Horizonte Industrial',
        'responsible_engineer_name' => 'Eng. Fernanda Souza',
        'power_kwp' => 82.5,
        'distributor' => 'CPFL Paulista',
        'notes' => '<p><strong>Atenção:</strong> validar QGBT.</p>',
        'checklist' => [
            ['id' => 1, 'title' => 'Vistoria técnica', 'stage' => 'Engenharia', 'done' => true],
        ],
    ]);

    $updateRes->assertSuccessful()
        ->assertJsonPath('project.responsible_engineer.name', 'Eng. Fernanda Souza')
        ->assertJsonCount(2, 'project.activities')
        ->assertJsonPath('project.activities.0.type', 'edit')
        ->assertJsonPath('project.activities.0.author', 'Carlos Engenharia');

    $editDescription = $updateRes->json('project.activities.0.description');
    expect($editDescription)
        ->toContain('Nome da usina alterado de "Usina Horizonte" para "Usina Horizonte Industrial".')
        ->toContain('Engenheiro responsável alterado de "Eng. Roberto Lima" para "Eng. Fernanda Souza".')
        ->toContain('Potência alterada de 50,0 kWp para 82,5 kWp.')
        ->toContain('Distribuidora definida como "CPFL Paulista".')
        ->toContain('Notas técnicas adicionadas.')
        ->toContain('Marco(s) concluído(s): "Vistoria técnica".');

    // 2. Re-sending unchanged values -> should NOT create another activity
    $noChangeRes = $this->actingAs($user)->putJson("/api/projects/{$projectId}", [
        'client_name' => 'Usina Horizonte Industrial',
        'responsible_engineer_name' => 'Eng. Fernanda Souza',
        'power_kwp' => 82.5,
        'distributor' => 'CPFL Paulista',
        'notes' => '<p><strong>Atenção:</strong> validar QGBT.</p>',
        'checklist' => [
            ['id' => 1, 'title' => 'Vistoria técnica', 'stage' => 'Engenharia', 'done' => true],
        ],
    ]);

    $noChangeRes->assertSuccessful()
        ->assertJsonCount(2, 'project.activities');

    // 3. Status transition -> stage_change activity
    $transitionRes = $this->actingAs($user)->patchJson("/api/projects/{$projectId}/status", [
        'status' => 'Em Obra',
        'notes' => 'Equipe mobilizada',
    ]);

    $transitionRes->assertSuccessful()
        ->assertJsonCount(3, 'project.activities')
        ->assertJsonPath('project.activities.0.type', 'stage_change');

    expect($transitionRes->json('project.activities.0.description'))
        ->toContain('Etapa alterada de Engenharia para Em Obra.')
        ->toContain('Equipe mobilizada');

    // 4. Manual occurrence -> persisted note activity
    $activityRes = $this->actingAs($user)->postJson("/api/projects/{$projectId}/activities", [
        'description' => 'Inversores entregues no canteiro.',
        'type' => 'note',
    ]);

    $activityRes->assertCreated()
        ->assertJsonPath('activity.type', 'note')
        ->assertJsonPath('activity.author', 'Carlos Engenharia')
        ->assertJsonPath('activity.description', 'Inversores entregues no canteiro.');

    // 5. Upload and delete attachment -> attachment activities persisted
    $uploadRes = $this->actingAs($user)->post("/api/projects/{$projectId}/attachments", [
        'file' => UploadedFile::fake()->create('art-usina.pdf', 120, 'application/pdf'),
        'category' => 'Projeto / ART',
    ], ['Accept' => 'application/json']);

    $uploadRes->assertCreated()
        ->assertJsonPath('activity.type', 'attachment');

    expect($uploadRes->json('activity.description'))->toContain('art-usina.pdf');

    $attachmentId = $uploadRes->json('attachment.id');

    $deleteRes = $this->actingAs($user)->deleteJson("/api/projects/{$projectId}/attachments/{$attachmentId}");

    $deleteRes->assertSuccessful()
        ->assertJsonPath('activity.type', 'attachment');

    expect($deleteRes->json('activity.description'))->toContain('Anexo removido (art-usina.pdf).');

    // Verify all 6 persisted activities hydrate on GET /projects Inertia page
    $this->actingAs($user)
        ->get('/projects')
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Projects/ProjectDataGrid')
            ->has('projects', 1)
            ->where('projects.0.responsible_engineer.name', 'Eng. Fernanda Souza')
            ->has('projects.0.activities', 6)
            ->where('projects.0.activities.0.description', 'Anexo removido (art-usina.pdf).')
        );

    expect(Project::findOrFail($projectId)->activities()->count())->toBe(6);
});
