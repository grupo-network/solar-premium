<?php

namespace App\Modules\Engineering\Services;

use App\Modules\Engineering\Models\HomologationProcess;

class HomologationRequirementService
{
    /**
     * Marca o processo como Em Exigencia, ajusta prazo e move etapa se necessario.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function flagRequirement(HomologationProcess $process, array $data): array
    {
        $deadlineDays = (int) ($data['deadline_days'] ?? 30);

        $process->is_in_requirement = true;
        $process->deadline_at = now()->addDays($deadlineDays);

        if (! empty($data['fallback_stage'])) {
            $process->current_stage = $data['fallback_stage'];
        }

        if (! empty($data['official_letter_path'])) {
            $process->official_letter_path = $data['official_letter_path'];
        }

        if (! empty($data['requirement_notes'])) {
            $process->requirement_notes = $data['requirement_notes'];
        }

        if ($process->exists) {
            $process->save();
        }

        return [
            'days_remaining' => $deadlineDays,
            'deadline_at' => $process->deadline_at,
            'current_stage' => $process->current_stage,
            'is_in_requirement' => true,
            'status' => 'Em Exigencia',
        ];
    }

    /**
     * Conclui a exigencia e restaura o processo para o fluxo normal de homologacao.
     */
    public function resolveRequirement(HomologationProcess $process, string $resolutionNotes = ''): void
    {
        $process->is_in_requirement = false;

        if ($process->exists) {
            $process->save();
        }
    }
}
