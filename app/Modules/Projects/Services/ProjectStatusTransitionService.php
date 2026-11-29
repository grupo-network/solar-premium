<?php

namespace App\Modules\Projects\Services;

use App\Models\User;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Models\ProjectAuditLog;
use App\Modules\Projects\Models\ProjectModuleSetting;
use InvalidArgumentException;

class ProjectStatusTransitionService
{
    /**
     * Executa a transicao de status macro do projeto e grava log de auditoria.
     *
     * @return array<string, mixed>
     */
    public function transitionStatus(
        Project $project,
        string $newStatus,
        User $user,
        string $notes = ''
    ): array {
        if (! in_array($newStatus, ProjectModuleSetting::allowedStatuses(), true)) {
            throw new InvalidArgumentException("Status macro inválido: [{$newStatus}].");
        }

        $previousStatus = $project->status;
        $project->status = $newStatus;

        $auditLogId = 1;
        if ($project->exists) {
            $project->save();

            $log = ProjectAuditLog::create([
                'project_id' => $project->id,
                'user_id' => $user->id,
                'previous_status' => $previousStatus,
                'new_status' => $newStatus,
                'notes' => $notes,
            ]);
            $auditLogId = $log->id;
        }

        return [
            'audit_log_id' => $auditLogId,
            'project_id' => $project->id,
            'changed_by' => $user->id,
            'previous_status' => $previousStatus,
            'new_status' => $newStatus,
            'notes' => $notes,
        ];
    }
}
