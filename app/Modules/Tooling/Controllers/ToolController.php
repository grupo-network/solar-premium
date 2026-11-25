<?php

namespace App\Modules\Tooling\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Projects\Models\Project;
use App\Modules\Tooling\Models\ResponsibilityTerm;
use App\Modules\Tooling\Models\Tool;
use App\Modules\Tooling\Services\ToolingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ToolController extends Controller
{
    public function __construct(
        protected ToolingService $toolingService
    ) {}

    /**
     * Página principal do módulo de Ferramentaria com dados reais do banco.
     */
    public function page(): Response
    {
        $tools = Tool::with(['currentTerm.requester'])
            ->latest()
            ->get()
            ->map(fn (Tool $tool): array => $this->serializeTool($tool));

        $projects = Project::query()
            ->select(['id', 'code', 'client_name'])
            ->orderBy('code')
            ->get();

        $activeTerms = ResponsibilityTerm::query()
            ->whereIn('status', ['active', 'partial'])
            ->latest()
            ->get(['id', 'term_number', 'requester_name']);

        return Inertia::render('Tooling/Index', [
            'initialTools' => $tools,
            'projects' => $projects,
            'activeTerms' => $activeTerms,
        ]);
    }

    /**
     * Listagem de ferramentas com filtros de status e categoria.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Tool::with(['currentTerm.requester']);

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->query('category'));
        }

        if ($request->filled('search')) {
            $search = (string) $request->query('search');
            $normalizedId = ltrim($search, '#');

            $query->where(function ($q) use ($search, $normalizedId) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%");

                if ($normalizedId !== '' && ctype_digit($normalizedId)) {
                    $q->orWhere('id', (int) $normalizedId);
                }
            });
        }

        $tools = $query->latest()->get()->map(fn (Tool $tool): array => $this->serializeTool($tool));

        return response()->json($tools);
    }

    /**
     * Serializa uma ferramenta com os dados do termo vigente para o frontend.
     *
     * @return array<string, mixed>
     */
    protected function serializeTool(Tool $tool): array
    {
        return [
            'id' => $tool->id,
            'name' => $tool->name,
            'category' => $tool->category,
            'serial_number' => $tool->serial_number,
            'status' => $tool->status,
            'notes' => $tool->notes,
            'current_responsibility_term_id' => $tool->current_responsibility_term_id,
            'current_term_number' => $tool->currentTerm?->term_number,
            'current_holder_name' => $tool->currentTerm?->requester_name,
            'created_at' => $tool->created_at?->format('Y-m-d'),
        ];
    }

    /**
     * Cadastro de nova ferramenta com ID numérico único gerado pelo sistema.
     */
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'serial_number' => 'nullable|string|max:100',
            'status' => 'nullable|in:available,in_field,maintenance',
            'notes' => 'nullable|string',
        ]);

        $tool = $this->toolingService->createTool($validated);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Ferramenta cadastrada com sucesso.',
                'tool' => [
                    'id' => $tool->id,
                    'name' => $tool->name,
                    'category' => $tool->category,
                    'serial_number' => $tool->serial_number,
                    'status' => $tool->status,
                    'notes' => $tool->notes,
                    'created_at' => $tool->created_at?->format('Y-m-d'),
                ],
            ], 201);
        }

        return back()->with('success', 'Ferramenta cadastrada com sucesso.');
    }

    /**
     * Atualização de dados cadastrais da ferramenta.
     */
    public function update(Request $request, Tool $tool): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'serial_number' => 'nullable|string|max:100',
            'status' => 'nullable|in:available,in_field,maintenance',
            'notes' => 'nullable|string',
        ]);

        $tool->update($validated);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Ferramenta atualizada com sucesso.',
                'tool' => $this->serializeTool($tool->fresh(['currentTerm.requester'])),
            ]);
        }

        return back()->with('success', 'Ferramenta atualizada com sucesso.');
    }
}
