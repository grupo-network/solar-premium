<?php

namespace App\Modules\Construction\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Construction\Models\ConstructionMilestone;
use App\Modules\Construction\Models\DailyWorkReport;
use App\Modules\Construction\Services\MilestoneProgressService;
use App\Modules\Construction\Services\RdoAsyncSubmissionService;
use App\Modules\Construction\Services\RdoReviewService;
use App\Modules\Projects\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RdoController extends Controller
{
    public function __construct(
        protected RdoAsyncSubmissionService $submissionService,
        protected RdoReviewService $reviewService,
        protected MilestoneProgressService $milestoneService
    ) {}

    /**
     * Lista relatorios diários e marcos da obra de um projeto.
     */
    public function index(Request $request, Project $project): Response|JsonResponse
    {
        $reports = DailyWorkReport::where('project_id', $project->id)
            ->with(['submitter', 'reviewer', 'photoRecords'])
            ->latest('report_date')
            ->get();

        $milestones = ConstructionMilestone::where('project_id', $project->id)
            ->orderBy('order_index')
            ->get();

        $totalProgress = $this->milestoneService->calculateTotalProgress($milestones->all());

        if ($request->wantsJson()) {
            return response()->json([
                'project' => $project,
                'reports' => $reports,
                'milestones' => $milestones,
                'total_progress' => $totalProgress,
            ]);
        }

        return Inertia::render('Construction/Index', [
            'project' => $project,
            'reports' => $reports,
            'milestones' => $milestones,
            'totalProgress' => $totalProgress,
        ]);
    }

    /**
     * Submissao assincrona de RDO pelo encarregado de campo.
     */
    public function submit(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'report_date' => ['required', 'date'],
            'weather_morning' => ['required', 'string'],
            'weather_afternoon' => ['nullable', 'string'],
            'headcount' => ['required', 'integer', 'min:1'],
            'completed_services' => ['required', 'string'],
            'photos' => ['nullable', 'array'],
        ]);

        $report = $this->submissionService->submitReport($validated, $user);

        return response()->json([
            'message' => 'RDO sincronizado com sucesso.',
            'report' => $report,
        ], 201);
    }

    /**
     * Parecer tecnico do engenheiro responsavel (aprovacao ou solicitacao de ajuste).
     */
    public function review(Request $request, DailyWorkReport $report): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'action' => ['required', 'in:approve,request_adjustment'],
            'notes' => ['nullable', 'string'],
        ]);

        if ($validated['action'] === 'approve') {
            $result = $this->reviewService->approve($report, $user, $validated['notes'] ?? '');
        } else {
            $result = $this->reviewService->requestAdjustment($report, $user, $validated['notes'] ?? '');
        }

        return response()->json([
            'status' => $report->status,
            'result' => $result,
        ]);
    }
}
