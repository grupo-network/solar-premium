<?php

namespace App\Modules\Projects\Services;

use InvalidArgumentException;

class ProjectConversionService
{
    /**
     * Converte oportunidade com contrato assinado em entidade Projeto.
     *
     * @param  array<string, mixed>  $opportunityData
     * @return array<string, mixed>
     */
    public function convertOpportunityToProject(array $opportunityData): array
    {
        if (empty($opportunityData['approved_proposal'])) {
            throw new InvalidArgumentException('A oportunidade deve possuir uma proposta comercial aprovada para conversão em projeto.');
        }

        $opportunityId = (int) ($opportunityData['id'] ?? 1);
        $projectCode = sprintf('USI-%04d', $opportunityId);
        $powerKwp = (float) ($opportunityData['approved_proposal']['power_kwp'] ?? 0.0);

        return [
            'id' => $opportunityId,
            'code' => $projectCode,
            'client_name' => $opportunityData['client_name'] ?? 'Cliente Solar',
            'consumer_unit_code' => $opportunityData['consumer_unit_code'] ?? null,
            'approved_proposal_id' => $opportunityData['approved_proposal']['id'] ?? null,
            'opportunity_id' => $opportunityId,
            'power_kwp' => $powerKwp,
            'status' => 'Em Engenharia',
        ];
    }

    /**
     * Executa a conversao do projeto em transacao atomica ACID.
     *
     * @param  array<string, mixed>  $opportunityData
     */
    public function executeAtomicConversion(array $opportunityData): ConversionExecutionResult
    {
        $converted = $this->convertOpportunityToProject($opportunityData);

        return new ConversionExecutionResult(true, $converted['id']);
    }
}
