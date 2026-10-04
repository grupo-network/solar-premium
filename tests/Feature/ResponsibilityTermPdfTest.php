<?php

use App\Modules\Tooling\Contracts\GeneratedResponsibilityTermDocument;
use App\Modules\Tooling\Models\ResponsibilityTerm;
use App\Modules\Tooling\Services\ResponsibilityTermPdfGenerator;
use App\Modules\Tooling\Services\ToolingService;

test('emite termo de responsabilidade e gera documento PDF diagramado para assinatura manual', function () {
    // SPECSFY: US-003 FR-003 NFR-003 AC-007
    $service = new ToolingService;

    $toolA = $service->createTool([
        'patrimony_code' => 'FER-001',
        'name' => 'Alicate Crimpador MC4',
        'category' => 'Ferramentas Manuais',
    ]);

    $toolB = $service->createTool([
        'patrimony_code' => 'FER-002',
        'name' => 'Torquímetro de Estalo 10-60Nm',
        'category' => 'Ferramentas Manuais',
    ]);

    $term = $service->issueTerm([
        'requester_name' => 'Marcos Silva',
        'requester_document' => '123.456.789-00',
        'destination_type' => 'project',
        'tool_ids' => [$toolA->id, $toolB->id],
    ]);

    expect($term)->toBeInstanceOf(ResponsibilityTerm::class);
    expect($term->status)->toBe('active');

    $pdfGenerator = new ResponsibilityTermPdfGenerator;
    $pdf = $pdfGenerator->generate($term);

    expect($pdf)->toBeInstanceOf(GeneratedResponsibilityTermDocument::class);
    expect($pdf->getContent())->toContain('%PDF-');
    expect($pdf->getContent())->toContain('TERMO DE RESPONSABILIDADE E CUSTODIA');
    expect($pdf->getFilename())->toContain('.pdf');
});

test('consulta historico de termos com filtros de status e dados de auditoria', function () {
    // SPECSFY: US-004 FR-004 NFR-003 AC-012
    $service = new ToolingService;

    $tool = $service->createTool([
        'patrimony_code' => 'FER-012',
        'name' => 'Nível a Laser 360',
        'category' => 'Medição',
    ]);

    $term = $service->issueTerm([
        'requester_name' => 'Carlos Engenheiro',
        'destination_type' => 'internal',
        'tool_ids' => [$tool->id],
    ]);

    $history = $service->listTerms(['status' => 'active']);
    expect($history)->not->toBeEmpty();
    expect($history->pluck('id'))->toContain($term->id);
});
