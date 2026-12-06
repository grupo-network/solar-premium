<?php

use App\Models\User;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Models\ProjectActivity;

test('arquiva e desarquiva usina via endpoint patch registrando historico', function () {
    $user = User::factory()->create(['role' => 'super_admin']);

    $project = Project::create([
        'code' => 'USI-ARC-001',
        'client_name' => 'Usina Arquivável',
        'power_kwp' => 80.5,
        'status' => 'Em Obra',
        'city' => 'Montes Claros',
        'state' => 'MG',
    ]);

    expect($project->fresh()->is_archived)->toBeFalse();

    $archiveRes = $this->actingAs($user)->patchJson("/api/projects/{$project->id}/archive", [
        'is_archived' => true,
    ]);

    $archiveRes->assertOk()
        ->assertJsonPath('project.id', $project->id)
        ->assertJsonPath('project.is_archived', true);

    expect($project->fresh()->is_archived)->toBeTrue();
    expect(
        ProjectActivity::where('project_id', $project->id)
            ->where('type', 'archive')
            ->where('description', 'Usina arquivada e ocultada do Kanban.')
            ->exists()
    )->toBeTrue();

    $unarchiveRes = $this->actingAs($user)->patchJson("/api/projects/{$project->id}/archive", [
        'is_archived' => false,
    ]);

    $unarchiveRes->assertOk()
        ->assertJsonPath('project.id', $project->id)
        ->assertJsonPath('project.is_archived', false);

    expect($project->fresh()->is_archived)->toBeFalse();
    expect(
        ProjectActivity::where('project_id', $project->id)
            ->where('type', 'archive')
            ->where('description', 'Usina desarquivada e restaurada ao Kanban.')
            ->exists()
    )->toBeTrue();
});

test('exclui usinas arquivadas dos indicadores ativos do dashboard e expoe is_archived na pagina de projetos', function () {
    $user = User::factory()->create(['role' => 'super_admin']);

    Project::create([
        'code' => 'USI-ACT-001',
        'client_name' => 'Usina Ativa',
        'power_kwp' => 100.0,
        'status' => 'Engenharia',
        'is_archived' => false,
    ]);

    Project::create([
        'code' => 'USI-ARC-002',
        'client_name' => 'Usina Arquivada',
        'power_kwp' => 250.0,
        'status' => 'Concluído',
        'is_archived' => true,
    ]);

    $dashboardRes = $this->actingAs($user)->get('/dashboard');
    $dashboardRes->assertOk();

    $stats = $dashboardRes->original->getData()['page']['props']['stats'];
    expect($stats['projectsCount'])->toBe(1);
    expect((float) $stats['totalPowerKwp'])->toBe(100.0);

    $projectsRes = $this->actingAs($user)->get('/projects');
    $projectsRes->assertOk();

    $pageProjects = collect($projectsRes->original->getData()['page']['props']['projects']);
    expect($pageProjects->firstWhere('code', 'USI-ACT-001')['is_archived'])->toBeFalse();
    expect($pageProjects->firstWhere('code', 'USI-ARC-002')['is_archived'])->toBeTrue();
});
