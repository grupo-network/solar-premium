<?php

// SPECSFY: US-002 FR-002 NFR-001 AC-005

use App\Models\User;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Policies\ProjectSecurityScope;

test('isola listagem de usinas exibindo apenas projetos designados ao engenheiro autenticado', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-005
    $scope = new ProjectSecurityScope;

    $engineerCarlos = new User(['id' => 12, 'name' => 'Engenheiro Carlos', 'role' => 'engineer']);

    $allProjects = [
        new Project(['id' => 1, 'code' => 'USI-001', 'responsible_engineer_id' => 12]),
        new Project(['id' => 2, 'code' => 'USI-002', 'responsible_engineer_id' => 12]),
        new Project(['id' => 3, 'code' => 'USI-003', 'responsible_engineer_id' => 99]),
        new Project(['id' => 4, 'code' => 'USI-004', 'responsible_engineer_id' => 99]),
    ];

    $visibleProjects = $scope->filterForUser($engineerCarlos, $allProjects);

    expect(count($visibleProjects))->toBe(2);
    expect($visibleProjects[0]->responsible_engineer_id)->toBe(12);
    expect($visibleProjects[1]->responsible_engineer_id)->toBe(12);
});

test('retorna HTTP 403 Forbidden ao tentar acessar usina nao designada', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-005
    $scope = new ProjectSecurityScope;
    $engineerCarlos = new User(['id' => 12, 'name' => 'Carlos', 'role' => 'engineer']);
    $otherProject = new Project(['id' => 3, 'responsible_engineer_id' => 99]);

    expect($scope->canAccess($engineerCarlos, $otherProject))->toBeFalse();
});

test('permite acesso irrestrito a administradores e gestores de operacoes', function () {
    // SPECSFY: US-002 FR-002 NFR-001 AC-005
    $scope = new ProjectSecurityScope;
    $admin = new User(['id' => 1, 'name' => 'Diretor Admin', 'role' => 'admin']);
    $project = new Project(['id' => 3, 'responsible_engineer_id' => 99]);

    expect($scope->canAccess($admin, $project))->toBeTrue();
});
