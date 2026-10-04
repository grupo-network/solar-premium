<?php

// SPECSFY: US-001 FR-001 NFR-003 AC-001

use App\Modules\Crm\Contracts\GeneratedProposalDocument;
use App\Modules\Crm\Services\ProposalService;
use App\Modules\Crm\Services\SolarCalculator;

test('calcula dimensionamento preliminar em kWp e geracao mensal a partir de 1200 kWh/mes', function () {
    // SPECSFY: US-001 FR-001 NFR-003 AC-001
    $calculator = new SolarCalculator;

    $result = $calculator->calculateSizing([
        'average_monthly_consumption_kwh' => 1200,
        'sun_peak_hours' => 4.5,
        'performance_ratio' => 0.78,
    ]);

    expect($result)->toHaveKey('recommended_kwp');
    expect($result['recommended_kwp'])->toBeGreaterThan(8.0);
    expect($result)->toHaveKey('estimated_monthly_generation_kwh');
    expect($result['estimated_monthly_generation_kwh'])->toBeGreaterThanOrEqual(1150);
});

test('gera documento de proposta em PDF diagramado a partir do modelo corporativo', function () {
    // SPECSFY: US-001 FR-001 NFR-003 AC-001
    $service = new ProposalService;

    $proposalData = [
        'lead_name' => 'Usina Fazenda Esperanca',
        'consumption_kwh' => 1200,
        'system_kwp' => 10.2,
        'module_brand' => 'Canadian Solar 550W',
        'inverter_brand' => 'Growatt 10kW',
        'total_amount' => 45000.00,
    ];

    $pdf = $service->generatePdf($proposalData);

    expect($pdf)->toBeInstanceOf(GeneratedProposalDocument::class);
    expect($pdf->getContent())->not->toBeEmpty();
    expect($pdf->getFilename())->toContain('.pdf');
});

test('rejeita dimensionamento quando consumo medio for zero ou negativo', function () {
    // SPECSFY: US-001 FR-001 NFR-003 AC-001
    $calculator = new SolarCalculator;

    expect(fn () => $calculator->calculateSizing([
        'average_monthly_consumption_kwh' => 0,
    ]))->toThrow(InvalidArgumentException::class);
});
