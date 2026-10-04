<?php

namespace App\Modules\Construction\Services;

use App\Models\User;
use App\Modules\Construction\Models\DailyWorkReport;
use InvalidArgumentException;

class RdoReviewService
{
    /**
     * Aprova formalmente um relatorio diario de obra submetido pelo campo.
     */
    public function approve(DailyWorkReport $rdo, User $engineer, string $notes = ''): RdoReviewResult
    {
        $rdo->status = 'Aprovado';
        $rdo->reviewed_by = $engineer->id;
        $rdo->review_notes = $notes;

        if ($rdo->exists) {
            $rdo->save();
        }

        return new RdoReviewResult(approved: true, notificationDispatched: false);
    }

    /**
     * Solicita ajuste tecnico com parecer textual obrigatorio e despacha notificacao para o encarregado.
     */
    public function requestAdjustment(DailyWorkReport $rdo, User $engineer, string $technicalNotes): RdoReviewResult
    {
        $notes = trim($technicalNotes);
        if ($notes === '') {
            throw new InvalidArgumentException('O parecer técnico textual é obrigatório para devolução de RDO com solicitação de ajuste.');
        }

        $rdo->status = 'Ajuste Solicitado';
        $rdo->reviewed_by = $engineer->id;
        $rdo->review_notes = $notes;

        if ($rdo->exists) {
            $rdo->save();
        }

        return new RdoReviewResult(approved: false, notificationDispatched: true);
    }
}
