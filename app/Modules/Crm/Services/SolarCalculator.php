<?php

namespace App\Modules\Crm\Services;

use InvalidArgumentException;

class SolarCalculator
{
    /**
     * Calcula o dimensionamento preliminar em kWp e geracao mensal estimada.
     *
     * @param  array<string, mixed>  $params
     * @return array<string, float>
     */
    public function calculateSizing(array $params): array
    {
        $monthlyConsumption = (float) ($params['average_monthly_consumption_kwh'] ?? 0.0);

        if ($monthlyConsumption <= 0.0) {
            throw new InvalidArgumentException('O consumo médio mensal deve ser superior a zero.');
        }

        $sunPeakHours = (float) ($params['sun_peak_hours'] ?? 4.50);
        $performanceRatio = (float) ($params['performance_ratio'] ?? 0.78);

        $dailyConsumptionKwh = $monthlyConsumption / 30.0;
        $recommendedKwp = round($dailyConsumptionKwh / ($sunPeakHours * $performanceRatio), 2);
        $estimatedMonthlyGenerationKwh = round($recommendedKwp * $sunPeakHours * 30.0 * $performanceRatio, 2);

        return [
            'recommended_kwp' => $recommendedKwp,
            'estimated_monthly_generation_kwh' => $estimatedMonthlyGenerationKwh,
            'daily_consumption_kwh' => round($dailyConsumptionKwh, 2),
            'sun_peak_hours' => $sunPeakHours,
            'performance_ratio' => $performanceRatio,
        ];
    }
}
