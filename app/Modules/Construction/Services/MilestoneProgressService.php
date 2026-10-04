<?php

namespace App\Modules\Construction\Services;

use App\Modules\Construction\Models\ConstructionMilestone;
use DomainException;
use InvalidArgumentException;

class MilestoneProgressService
{
    /**
     * Recalcula o avanco fisico consolidado da usina ponderado pelos pesos dos marcos.
     *
     * @param  array<ConstructionMilestone>  $milestones
     */
    public function calculateTotalProgress(array $milestones): float
    {
        $totalProgress = 0.0;

        foreach ($milestones as $milestone) {
            $weight = (float) ($milestone->weight_percentage ?? 0.0);
            $progress = (float) ($milestone->progress_percentage ?? 0.0);

            $totalProgress += ($weight / 100.0) * $progress;
        }

        return round($totalProgress, 2);
    }

    /**
     * Valida que a soma dos pesos de todos os marcos totaliza exatamente 100%.
     *
     * @param  array<ConstructionMilestone>  $milestones
     *
     * @throws DomainException
     */
    public function validateMilestoneWeights(array $milestones): bool
    {
        $totalWeight = 0.0;

        foreach ($milestones as $milestone) {
            $totalWeight += (float) ($milestone->weight_percentage ?? 0.0);
        }

        if (abs($totalWeight - 100.0) > 0.01) {
            throw new DomainException("A soma dos pesos percentuais dos marcos da obra deve totalizar exatamente 100% (atual: {$totalWeight}%).");
        }

        return true;
    }

    /**
     * Atualiza o progresso fisico de um marco individual validando os limites permitidos.
     *
     * @throws InvalidArgumentException
     */
    public function updateMilestoneProgress(ConstructionMilestone $milestone, float $newProgress): ConstructionMilestone
    {
        if ($newProgress < 0.0 || $newProgress > 100.0) {
            throw new InvalidArgumentException("A porcentagem de progresso do marco deve estar situada estritamente entre 0% e 100% (informado: {$newProgress}%).");
        }

        $milestone->progress_percentage = $newProgress;

        if ($milestone->exists) {
            $milestone->save();
        }

        return $milestone;
    }
}
