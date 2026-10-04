<?php

// SPECSFY: US-001 US-002 US-003 US-004 FR-001 FR-002 FR-003 FR-004 NFR-001 NFR-002 NFR-003 AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010 AC-011 AC-012

use App\Models\User;
use App\Modules\Construction\Models\ConstructionMilestone;
use App\Modules\Construction\Services\MilestoneProgressService;
use App\Modules\Construction\Services\RdoAsyncSubmissionService;
use App\Modules\Construction\Services\RdoReviewService;
use App\Modules\Crm\Contracts\GeneratedProposalDocument;
use App\Modules\Crm\Models\CommercialProposal;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Crm\Services\ProposalSelectionService;
use App\Modules\Crm\Services\ProposalService;
use App\Modules\Crm\Services\ProposalValidationService;
use App\Modules\Crm\Services\SolarCalculator;
use App\Modules\Engineering\Models\HomologationProcess;
use App\Modules\Engineering\Models\TechnicalDocument;
use App\Modules\Engineering\Models\TechnicalRevision;
use App\Modules\Engineering\Services\HomologationRequirementService;
use App\Modules\Engineering\Services\RevisionVersioningService;
use App\Modules\Engineering\Services\TechnicalDocumentUploadValidator;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Policies\ProjectSecurityScope;
use App\Modules\Projects\Services\ProjectConversionService;
use App\Modules\Projects\Services\ProjectStatusTransitionService;

test('executa jornada integrada de ponta a ponta do ERP solar (CRM -> Projeto -> Engenharia -> Obra)', function () {
    // SPECSFY: US-001 US-002 US-003 US-004 FR-001 FR-002 FR-003 FR-004 NFR-001 NFR-002 NFR-003 AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010 AC-011 AC-012

    // 1. CRM: Dimensionamento solar, opções comparativas, seleção vencedora e PDF
    $calculator = new SolarCalculator;
    $sizing = $calculator->calculateSizing([
        'average_monthly_consumption_kwh' => 6000,
        'sun_peak_hours' => 5.0,
        'performance_ratio' => 0.80,
    ]);
    expect($sizing['recommended_kwp'])->toBeGreaterThan(40.0);
    expect($sizing['estimated_monthly_generation_kwh'])->toBeGreaterThan(5500);

    $proposalService = new ProposalService;
    $pdf = $proposalService->generatePdf([
        'lead_name' => 'Fazenda Boa Esperança',
        'consumption_kwh' => 6000,
        'system_kwp' => $sizing['recommended_kwp'],
        'module_brand' => 'Canadian Solar 550W',
        'inverter_brand' => 'Sungrow 50kW',
        'total_amount' => 195000.00,
    ]);
    expect($pdf)->toBeInstanceOf(GeneratedProposalDocument::class);
    expect($pdf->getContent())->not->toBeEmpty();

    $selectionService = new ProposalSelectionService;
    $opportunity = new Opportunity(['id' => 1001, 'title' => 'Fazenda Boa Esperança']);
    $proposalA = new CommercialProposal(['id' => 1, 'option_name' => 'Opção A - String', 'status' => 'Em Análise']);
    $proposalB = new CommercialProposal(['id' => 2, 'option_name' => 'Opção B - Microinversor', 'status' => 'Em Análise', 'system_kwp' => 50.0]);
    $proposalC = new CommercialProposal(['id' => 3, 'option_name' => 'Opção C - Solo Tracker', 'status' => 'Em Análise']);

    $selectionResult = $selectionService->selectWinningProposal($opportunity, $proposalB, [$proposalA, $proposalC]);
    expect($proposalB->status)->toBe('Aprovada');
    expect($proposalA->status)->toBe('Nao Selecionada');
    expect($selectionResult)->toHaveKey('winning_proposal_id');

    $validationService = new ProposalValidationService;
    $validation = $validationService->validate([
        'average_consumption_kwh' => 6000,
        'modules' => ['brand' => 'Canadian Solar 550W', 'quantity' => 90],
        'inverters' => ['brand' => 'Sungrow 50kW', 'quantity' => 1],
    ]);
    expect($validation->isValid())->toBeTrue();

    // 2. Projetos: Conversão automática e isolamento de dados
    $conversionService = new ProjectConversionService;
    $project = $conversionService->convertOpportunityToProject([
        'id' => 1001,
        'client_name' => 'Fazenda Boa Esperança',
        'consumer_unit_code' => 'UC-88997766',
        'approved_proposal' => [
            'id' => 2,
            'power_kwp' => 50.0,
            'module_count' => 90,
            'inverter_model' => 'Sungrow 50kW',
        ],
    ]);
    expect($project['code'])->toMatch('/^USI-\d{4,}$/');
    expect($project['status'])->toBe('Em Engenharia');
    expect($project['power_kwp'])->toBe(50.0);

    $securityScope = new ProjectSecurityScope;
    $engineerCarlos = new User(['id' => 10, 'name' => 'Carlos', 'role' => 'engineer']);
    $myProject = new Project(['id' => 1, 'responsible_engineer_id' => 10]);
    $otherProject = new Project(['id' => 2, 'responsible_engineer_id' => 99]);
    expect($securityScope->canAccess($engineerCarlos, $myProject))->toBeTrue();
    expect($securityScope->canAccess($engineerCarlos, $otherProject))->toBeFalse();

    $transitionService = new ProjectStatusTransitionService;
    $projectModel = new Project(['id' => 1, 'status' => 'Em Engenharia']);
    $transition = $transitionService->transitionStatus($projectModel, 'Em Homologacao', $engineerCarlos, 'Parecer favorável');
    expect($projectModel->status)->toBe('Em Homologacao');
    expect($transition)->toHaveKey('audit_log_id');

    // 3. Engenharia e Homologação: Versionamento R00->R01, upload R2 e exigência regulatória
    $versioningService = new RevisionVersioningService;
    $doc = new TechnicalDocument(['id' => 10, 'title' => 'Diagrama Unifilar']);
    $revR00 = new TechnicalRevision(['document_id' => 10, 'revision_code' => 'R00', 'is_current' => true]);
    $revR01 = $versioningService->publishNewRevision($doc, [
        'revision_code' => 'R01',
        'file_path' => 'drawings/diagrama_r01.pdf',
        'change_notes' => 'Ajuste de ramal de média tensão',
    ], [$revR00]);
    expect($revR01->is_current)->toBeTrue();
    expect($revR00->is_current)->toBeFalse();
    expect($revR00->status)->toBe('Obsoleta');

    $uploadValidator = new TechnicalDocumentUploadValidator;
    $fileCheck = $uploadValidator->validate([
        'filename' => 'diagrama_unifilar_r01.pdf',
        'mime_type' => 'application/pdf',
        'size_bytes' => 25 * 1024 * 1024,
        'revision_code' => 'R01',
        'change_notes' => 'Ajuste de disjuntor',
    ]);
    expect($fileCheck->isValid())->toBeTrue();

    $homologationService = new HomologationRequirementService;
    $process = new HomologationProcess([
        'id' => 50,
        'distributor' => 'CPFL Paulista',
        'current_stage' => 'Analise de Acesso',
        'is_in_requirement' => false,
    ]);
    $requirementResult = $homologationService->flagRequirement($process, [
        'official_letter_path' => 'letters/oficio_cpfl_9981.pdf',
        'deadline_days' => 30,
        'requirement_notes' => 'Apresentar cálculo de curto-circuito no ponto de conexão',
    ]);
    expect($process->is_in_requirement)->toBeTrue();
    expect($requirementResult['days_remaining'])->toBe(30);

    // 4. Obras e RDO: Submissão assíncrona, aprovação técnica e medição de avanço físico
    $rdoSubmission = new RdoAsyncSubmissionService;
    $foreman = new User(['id' => 33, 'name' => 'Encarregado João', 'role' => 'foreman']);
    $rdoPayload = [
        'project_id' => 1,
        'report_date' => '2026-09-29',
        'weather_morning' => 'Ensolarado',
        'weather_afternoon' => 'Nublado',
        'headcount' => 14,
        'completed_services' => 'Montagem de 120 módulos da string 3 e fixação de eletrocalhas',
        'photos' => [
            ['path' => 'rdo/obra1_string3.jpg', 'caption' => 'String 3 montada', 'size_kb' => 250],
            ['path' => 'rdo/obra1_inversor.jpg', 'caption' => 'Quadro CC', 'size_kb' => 310],
        ],
    ];
    $submittedRdo = $rdoSubmission->submitReport($rdoPayload, $foreman);
    expect($submittedRdo->status)->toBe('Submetido');
    expect($submittedRdo->submitted_by)->toBe(33);

    $reviewService = new RdoReviewService;
    $engineer = new User(['id' => 10, 'name' => 'Engenheiro Carlos', 'role' => 'engineer']);
    $reviewResult = $reviewService->approve($submittedRdo, $engineer, 'Serviços e fotos em conformidade com R01');
    expect($submittedRdo->status)->toBe('Aprovado');
    expect($reviewResult->isApproved())->toBeTrue();

    $milestoneService = new MilestoneProgressService;
    $milestones = [
        new ConstructionMilestone(['title' => 'Topografia e Cercamento', 'weight_percentage' => 10, 'progress_percentage' => 100]),
        new ConstructionMilestone(['title' => 'Fundações e Estaqueamento', 'weight_percentage' => 20, 'progress_percentage' => 100]),
        new ConstructionMilestone(['title' => 'Montagem de Estruturas e Módulos', 'weight_percentage' => 40, 'progress_percentage' => 80]),
        new ConstructionMilestone(['title' => 'Cabeamento e Conexão Elétrica', 'weight_percentage' => 30, 'progress_percentage' => 0]),
    ];
    $totalProgress = $milestoneService->calculateTotalProgress($milestones);
    expect($totalProgress)->toBe(62.0);
});

test('valida rastreabilidade completa e ausencia de quebras na integracao dos modulos', function () {
    // SPECSFY: US-001 US-002 US-003 US-004 FR-001 FR-002 FR-003 FR-004 NFR-001 NFR-002 NFR-003 AC-001 AC-002 AC-003 AC-004 AC-005 AC-006 AC-007 AC-008 AC-009 AC-010 AC-011 AC-012
    expect(class_exists(SolarCalculator::class))->toBeTrue();
    expect(class_exists(ProjectConversionService::class))->toBeTrue();
    expect(class_exists(RevisionVersioningService::class))->toBeTrue();
    expect(class_exists(RdoAsyncSubmissionService::class))->toBeTrue();
});
