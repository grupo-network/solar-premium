<?php

namespace App\Modules\Projects\Policies;

use App\Models\User;
use App\Modules\Projects\Models\Project;

class ProjectSecurityScope
{
    /**
     * Filtra projetos visiveis conforme as permissoes do usuario autenticado.
     *
     * @param  array<Project>  $projects
     * @return array<Project>
     */
    public function filterForUser(User $user, array $projects): array
    {
        if ($this->hasUnrestrictedAccess($user)) {
            return array_values($projects);
        }

        $filtered = array_filter($projects, function (Project $project) use ($user) {
            return (int) $project->responsible_engineer_id === (int) $user->id;
        });

        return array_values($filtered);
    }

    /**
     * Verifica se o usuario tem permissao de acesso ao projeto especifico.
     */
    public function canAccess(User $user, Project $project): bool
    {
        if ($this->hasUnrestrictedAccess($user)) {
            return true;
        }

        return (int) $project->responsible_engineer_id === (int) $user->id;
    }

    /**
     * Determina se o usuario possui acesso irrestrito a todos os projetos.
     */
    protected function hasUnrestrictedAccess(User $user): bool
    {
        $role = $user->role ?? '';

        return in_array($role, ['super_admin', 'admin', 'operations_manager', 'director'], true);
    }
}
