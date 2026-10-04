<?php

namespace App\Modules\Projects\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Policies\ProjectSecurityScope;
use App\Modules\Projects\Services\ProjectStatusTransitionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function __construct(
        protected ProjectSecurityScope $securityScope,
        protected ProjectStatusTransitionService $transitionService
    ) {}

    /**
     * Listagem de usinas filtradas pelo escopo do usuario.
     */
    public function index(Request $request): Response|JsonResponse
    {
        $user = $request->user();
        $query = Project::with(['responsibleEngineer', 'approvedProposal'])->latest();

        $allProjects = $query->get()->all();
        $visibleProjects = $this->securityScope->filterForUser($user, $allProjects);

        if ($request->wantsJson()) {
            return response()->json($visibleProjects);
        }

        return Inertia::render('Projects/Index', [
            'projects' => $visibleProjects,
        ]);
    }

    /**
     * Exibicao de detalhes de uma usina.
     */
    public function show(Request $request, Project $project): Response|JsonResponse
    {
        $user = $request->user();

        if (! $this->securityScope->canAccess($user, $project)) {
            abort(403, 'Acesso não autorizado para esta usina.');
        }

        $project->load(['responsibleEngineer', 'approvedProposal', 'auditLogs.user']);

        if ($request->wantsJson()) {
            return response()->json($project);
        }

        return Inertia::render('Projects/Show', [
            'project' => $project,
        ]);
    }

    /**
     * Transicao de status macro do projeto.
     */
    public function transition(Request $request, Project $project): JsonResponse
    {
        $user = $request->user();

        if (! $this->securityScope->canAccess($user, $project)) {
            abort(403, 'Acesso não autorizado para alterar o status desta usina.');
        }

        $validated = $request->validate([
            'status' => ['required', 'string'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $result = $this->transitionService->transitionStatus(
            $project,
            $validated['status'],
            $user,
            $validated['notes'] ?? ''
        );

        return response()->json($result);
    }
}
