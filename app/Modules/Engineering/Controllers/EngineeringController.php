<?php

namespace App\Modules\Engineering\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Engineering\Models\HomologationProcess;
use App\Modules\Engineering\Models\TechnicalDocument;
use App\Modules\Engineering\Services\HomologationRequirementService;
use App\Modules\Engineering\Services\RevisionVersioningService;
use App\Modules\Engineering\Services\TechnicalDocumentUploadValidator;
use App\Modules\Projects\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EngineeringController extends Controller
{
    public function __construct(
        protected RevisionVersioningService $versioningService,
        protected HomologationRequirementService $homologationService,
        protected TechnicalDocumentUploadValidator $uploadValidator
    ) {}

    /**
     * Exibe o painel de engenharia e pranchas tecnicas do projeto.
     */
    public function index(Request $request, Project $project): Response|JsonResponse
    {
        $documents = TechnicalDocument::where('project_id', $project->id)
            ->with(['revisions' => fn ($q) => $q->latest()])
            ->get();

        $homologation = HomologationProcess::where('project_id', $project->id)->first();

        if ($request->wantsJson()) {
            return response()->json([
                'project' => $project,
                'documents' => $documents,
                'homologation' => $homologation,
            ]);
        }

        return Inertia::render('Engineering/Index', [
            'project' => $project,
            'documents' => $documents,
            'homologation' => $homologation,
        ]);
    }

    /**
     * Upload e publicacao de nova revisao de prancha tecnica.
     */
    public function publishRevision(Request $request, TechnicalDocument $document): JsonResponse
    {
        $validated = $request->validate([
            'filename' => ['required', 'string'],
            'revision_code' => ['required', 'string'],
            'file_path' => ['required', 'string'],
            'change_notes' => ['required', 'string'],
            'size_bytes' => ['required', 'integer'],
            'mime_type' => ['nullable', 'string'],
        ]);

        $validationResult = $this->uploadValidator->validate($validated);
        if (! $validationResult->isValid()) {
            return response()->json(['errors' => $validationResult->getErrors()], 422);
        }

        $existingRevisions = $document->revisions()->get()->all();
        $newRevision = $this->versioningService->publishNewRevision($document, $validated, $existingRevisions);

        return response()->json([
            'message' => 'Revisão técnica publicada com sucesso.',
            'revision' => $newRevision,
        ], 201);
    }

    /**
     * Registra exigencia no processo de homologacao.
     */
    public function flagRequirement(Request $request, HomologationProcess $process): JsonResponse
    {
        $validated = $request->validate([
            'deadline_days' => ['required', 'integer', 'min:1'],
            'official_letter_path' => ['nullable', 'string'],
            'requirement_notes' => ['nullable', 'string'],
            'fallback_stage' => ['nullable', 'string'],
        ]);

        $result = $this->homologationService->flagRequirement($process, $validated);

        return response()->json($result);
    }
}
