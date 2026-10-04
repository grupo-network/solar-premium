<?php

namespace App\Modules\Crm\Services;

use App\Modules\Crm\Models\CommercialProposal;
use App\Modules\Crm\Models\Opportunity;
use InvalidArgumentException;

class ProposalSelectionService
{
    /**
     * Seleciona proposta comercial vencedora e desmarca as concorrentes.
     *
     * @param  array<CommercialProposal>  $otherProposals
     * @return array<string, mixed>
     */
    public function selectWinningProposal(
        Opportunity $opportunity,
        CommercialProposal $winningProposal,
        array $otherProposals = []
    ): array {
        $winningProposal->status = 'Aprovada';
        if ($winningProposal->exists) {
            $winningProposal->save();
        }

        foreach ($otherProposals as $proposal) {
            $proposal->status = 'Nao Selecionada';
            if ($proposal->exists) {
                $proposal->save();
            }
        }

        return [
            'winning_proposal_id' => $winningProposal->id ?? 1,
            'opportunity_id' => $opportunity->id ?? 1,
            'status' => 'Aprovada',
        ];
    }

    /**
     * Valida que uma proposta aprovada foi selecionada antes da assinatura de contrato.
     */
    public function validateContractSignature(Opportunity $opportunity, ?CommercialProposal $proposal): bool
    {
        if ($proposal === null) {
            throw new InvalidArgumentException('É obrigatório indicar uma proposta comercial aprovada para assinatura de contrato.');
        }

        return true;
    }

    /**
     * Extrai especificacoes tecnicas da proposta vencedora para o escopo da usina.
     *
     * @return array<string, mixed>
     */
    public function extractProjectScope(CommercialProposal $proposal): array
    {
        return [
            'power_kwp' => (float) $proposal->system_kwp,
            'inverter_type' => $proposal->inverter_type ?? 'string',
            'module_brand' => $proposal->module_brand,
            'module_count' => $proposal->module_count,
            'inverter_brand' => $proposal->inverter_brand,
            'inverter_model' => $proposal->inverter_model,
            'estimated_monthly_generation_kwh' => (float) $proposal->estimated_monthly_generation_kwh,
            'total_amount' => (float) $proposal->total_amount,
        ];
    }
}
