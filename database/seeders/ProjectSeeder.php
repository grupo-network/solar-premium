<?php

namespace Database\Seeders;

use App\Modules\Projects\Models\Project;
use Illuminate\Database\Seeder;

class ProjectSeeder extends Seeder
{
    /**
     * Popula usinas fotovoltaicas de demonstração para testes de O&M e Ferramentaria.
     */
    public function run(): void
    {
        $projects = [
            [
                'code' => 'USN-001',
                'client_name' => 'Fazenda Sol Nascente',
                'consumer_unit_code' => 'UC-10293847',
                'power_kwp' => 500.0,
                'status' => 'Concluído',
                'city' => 'Ribeirão Preto',
                'state' => 'SP',
                'address' => 'Rod. Anhanguera, Km 312',
            ],
            [
                'code' => 'USN-002',
                'client_name' => 'Supermercado Bom Preço',
                'consumer_unit_code' => 'UC-20485912',
                'power_kwp' => 120.0,
                'status' => 'Pós-Venda',
                'city' => 'Campinas',
                'state' => 'SP',
                'address' => 'Av. Brasil, 1450',
            ],
            [
                'code' => 'USN-003',
                'client_name' => 'Indústria Metalúrgica Vale',
                'consumer_unit_code' => 'UC-30918273',
                'power_kwp' => 350.0,
                'status' => 'Pós-Venda',
                'city' => 'Sorocaba',
                'state' => 'SP',
                'address' => 'Distrito Industrial, Quadra 4',
            ],
            [
                'code' => 'USN-004',
                'client_name' => 'Condomínio Residencial Bella Vista',
                'consumer_unit_code' => 'UC-40581923',
                'power_kwp' => 120.0,
                'status' => 'Concluído',
                'city' => 'São Carlos',
                'state' => 'SP',
                'address' => 'Alameda das Palmeiras, 220',
            ],
        ];

        foreach ($projects as $project) {
            Project::firstOrCreate(
                ['code' => $project['code']],
                $project
            );
        }
    }
}
