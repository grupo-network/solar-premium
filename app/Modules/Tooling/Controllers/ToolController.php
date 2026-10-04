<?php

namespace App\Modules\Tooling\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Tooling\Models\Tool;
use App\Modules\Tooling\Services\ToolingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ToolController extends Controller
{
    public function __construct(
        protected ToolingService $toolingService
    ) {}

    /**
     * Listagem de ferramentas patrimoniais com filtros de status e categoria.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Tool::with(['currentResponsibilityTerm.requester']);

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->query('category'));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('patrimony_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%");
            });
        }

        $tools = $query->latest()->get()->map(function ($tool) {
            return [
                'id' => $tool->id,
                'patrimony_code' => $tool->patrimony_code,
                'name' => $tool->name,
                'category' => $tool->category,
                'serial_number' => $tool->serial_number,
                'status' => $tool->status,
                'notes' => $tool->notes,
                'current_responsibility_term_id' => $tool->current_responsibility_term_id,
                'current_term_number' => $tool->currentResponsibilityTerm?->term_number,
                'current_holder_name' => $tool->currentResponsibilityTerm?->requester_name,
                'created_at' => $tool->created_at?->format('Y-m-d'),
            ];
        });

        return response()->json($tools);
    }

    /**
     * Cadastro de nova ferramenta patrimonial.
     */
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'patrimony_code' => 'required|string|max:100|unique:tools,patrimony_code',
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
                    'patrimony_code' => $tool->patrimony_code,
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
            'patrimony_code' => 'required|string|max:100|unique:tools,patrimony_code,'.$tool->id,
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
                'tool' => $tool,
            ]);
        }

        return back()->with('success', 'Ferramenta atualizada com sucesso.');
    }
}
