<?php

namespace App\Modules\Crm\Services;

use DomainException;

class ProposalValidationService
{
    /**
     * Valida os dados obrigatorios para emissao de proposta comercial.
     *
     * @param  array<string, mixed>  $payload
     */
    public function validate(array $payload): ProposalValidationResult
    {
        $errors = [];

        $consumption = (float) ($payload['average_consumption_kwh'] ?? 0);
        if ($consumption <= 0) {
            $errors['average_consumption_kwh'] = 'O consumo médio deve ser superior a zero para dimensionamento.';
        }

        if (empty($payload['modules']) || ! is_array($payload['modules'])) {
            $errors['modules'] = 'A seleção de módulos fotovoltaicos é obrigatória.';
        }

        if (empty($payload['inverters']) || ! is_array($payload['inverters'])) {
            $errors['inverters'] = 'A seleção de inversores é obrigatória.';
        }

        return new ProposalValidationResult($errors);
    }

    /**
     * Impede transicao de oportunidade para Contrato Assinado sem proposta valida vinculada.
     *
     * @param  array<string, mixed>  $opportunity
     *
     * @throws DomainException
     */
    public function assertCanTransitionToContractSigned(array $opportunity): void
    {
        if (empty($opportunity['has_valid_proposal'])) {
            throw new DomainException('Não é possível avançar para Contrato Assinado sem uma proposta comercial válida e aprovada vinculada.');
        }
    }
}
