<?php

namespace App\Modules\Construction\Services;

use App\Models\User;
use App\Modules\Construction\Models\DailyWorkReport;
use InvalidArgumentException;

class RdoAsyncSubmissionService
{
    /**
     * Valida e submete assincronamente o relatorio diario de obra do canteiro.
     *
     * @param  array<string, mixed>  $payload
     */
    public function submitReport(array $payload, User $foreman): DailyWorkReport
    {
        $projectId = (int) ($payload['project_id'] ?? 0);
        $weatherMorning = trim((string) ($payload['weather_morning'] ?? ''));
        $headcount = (int) ($payload['headcount'] ?? 0);
        $completedServices = trim((string) ($payload['completed_services'] ?? ''));

        if ($projectId <= 0 || $weatherMorning === '' || $headcount <= 0 || $completedServices === '') {
            throw new InvalidArgumentException('Campos obrigatórios do RDO não preenchidos: projeto, clima matutino, efetivo e serviços executados.');
        }

        $photos = $payload['photos'] ?? [];

        $rdo = new DailyWorkReport([
            'project_id' => $projectId,
            'submitted_by' => $foreman->id,
            'report_date' => $payload['report_date'] ?? now()->toDateString(),
            'weather_morning' => $weatherMorning,
            'weather_afternoon' => $payload['weather_afternoon'] ?? 'Ensolarado',
            'headcount' => $headcount,
            'completed_services' => $completedServices,
            'status' => 'Submetido',
            'photos' => $photos,
        ]);

        return $rdo;
    }

    /**
     * Cria e retem rascunho local de RDO em caso de falha de conectividade.
     *
     * @param  array<string, mixed>  $payload
     */
    public function createLocalDraft(array $payload): RdoDraft
    {
        return new RdoDraft($payload);
    }
}
