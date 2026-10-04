<?php

namespace App\Modules\Tooling\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Tooling\Models\ResponsibilityTerm;
use App\Modules\Tooling\Services\ResponsibilityTermPdfGenerator;
use App\Modules\Tooling\Services\ToolingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use InvalidArgumentException;

class ResponsibilityTermController extends Controller
{
    public function __construct(
        protected ToolingService $toolingService,
        protected ResponsibilityTermPdfGenerator $pdfGenerator
    ) {}

    /**
     * Listagem de termos emitidos e historico com filtros de status e auditoria.
     */
    public function index(Request $request): JsonResponse
    {
        $terms = $this->toolingService->listTerms($request->all());

        return response()->json($terms);
    }

    /**
     * Emissao de novo Termo de Responsabilidade com alocacao atomica de ferramentas.
     */
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'requester_name' => 'required|string|max:255',
            'requester_document' => 'nullable|string|max:50',
            'destination_type' => 'required|in:project,internal,other',
            'project_id' => 'required_if:destination_type,project|nullable|exists:projects,id',
            'destination_notes' => 'nullable|string',
            'expected_return_at' => 'nullable|date',
            'tool_ids' => 'required|array|min:1',
            'tool_ids.*' => 'required|exists:tools,id',
        ]);

        try {
            $term = $this->toolingService->issueTerm($validated);

            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'Termo de responsabilidade emitido com sucesso.',
                    'term' => $term->load('items.tool'),
                ], 201);
            }

            return back()->with('success', 'Termo de responsabilidade emitido com sucesso.');
        } catch (InvalidArgumentException $e) {
            if ($request->wantsJson()) {
                return response()->json(['message' => $e->getMessage()], 422);
            }

            return back()->withErrors(['tool_ids' => $e->getMessage()]);
        }
    }

    /**
     * Gera e entrega o PDF diagramado do termo para impressao fisica e assinatura manual.
     */
    public function downloadPdf(ResponsibilityTerm $term): HttpResponse
    {
        $document = $this->pdfGenerator->generate($term);

        return response($document->getContent(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$document->getFilename().'"',
        ]);
    }

    /**
     * Baixa digital de devolucao de ferramenta no balcao com triagem de avarias.
     */
    public function returnItem(Request $request, int $termId, int $toolId): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:returned_intact,returned_damaged',
            'damage_notes' => 'required_if:status,returned_damaged|nullable|string',
        ]);

        try {
            $item = $this->toolingService->returnTermItem($termId, $toolId, $validated);

            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'Devolução registrada com sucesso.',
                    'item' => $item,
                ]);
            }

            return back()->with('success', 'Devolução registrada com sucesso.');
        } catch (InvalidArgumentException $e) {
            if ($request->wantsJson()) {
                return response()->json(['message' => $e->getMessage()], 422);
            }

            return back()->withErrors(['status' => $e->getMessage()]);
        }
    }
}
