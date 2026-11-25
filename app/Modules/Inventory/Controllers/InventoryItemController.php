<?php

namespace App\Modules\Inventory\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Services\InventoryStockService;
use App\Modules\Projects\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoryItemController extends Controller
{
    /**
     * Página principal do módulo de Almoxarifado com dados reais do banco.
     */
    public function page(): Response
    {
        $items = InventoryItem::query()
            ->latest()
            ->get()
            ->map(fn (InventoryItem $item): array => [
                'id' => $item->id,
                'description' => $item->description,
                'category' => $item->category,
                'unit' => $item->unit,
                'current_quantity' => (float) $item->current_quantity,
                'minimum_quantity' => (float) $item->minimum_quantity,
                'average_unit_cost' => (float) $item->average_unit_cost,
                'notes' => $item->notes,
                'created_at' => $item->created_at?->format('Y-m-d'),
            ])
            ->values();

        $projects = Project::query()
            ->select(['id', 'code', 'client_name'])
            ->orderBy('code')
            ->get();

        return Inertia::render('Inventory/Index', [
            'initialItems' => $items,
            'projects' => $projects,
        ]);
    }

    /**
     * Listagem de insumos de almoxarifado.
     */
    public function index(Request $request): JsonResponse
    {
        $query = InventoryItem::query();

        if ($request->filled('category')) {
            $query->where('category', $request->query('category'));
        }

        if ($request->filled('search')) {
            $search = (string) $request->query('search');
            $normalizedId = ltrim($search, '#');

            $query->where(function ($q) use ($search, $normalizedId) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");

                if ($normalizedId !== '' && ctype_digit($normalizedId)) {
                    $q->orWhere('id', (int) $normalizedId);
                }
            });
        }

        return response()->json($query->latest()->get());
    }

    /**
     * Cadastro de novo insumo de estoque.
     */
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:20',
            'minimum_quantity' => 'nullable|numeric|min:0',
            'average_unit_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $item = InventoryItem::create([
            'description' => $validated['description'],
            'category' => $validated['category'],
            'unit' => $validated['unit'],
            'current_quantity' => 0.0,
            'minimum_quantity' => (float) ($validated['minimum_quantity'] ?? 0.0),
            'average_unit_cost' => (float) ($validated['average_unit_cost'] ?? 0.0),
            'notes' => $validated['notes'] ?? null,
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Insumo cadastrado com sucesso.',
                'item' => $item->fresh(),
            ], 201);
        }

        return back()->with('success', 'Insumo cadastrado com sucesso.');
    }

    /**
     * Atualização de dados cadastrais do insumo.
     */
    public function update(Request $request, InventoryItem $item): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:20',
            'minimum_quantity' => 'nullable|numeric|min:0',
            'average_unit_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $item->update([
            'description' => $validated['description'],
            'category' => $validated['category'],
            'unit' => $validated['unit'],
            'minimum_quantity' => (float) ($validated['minimum_quantity'] ?? $item->minimum_quantity),
            'average_unit_cost' => (float) ($validated['average_unit_cost'] ?? $item->average_unit_cost),
            'notes' => $validated['notes'] ?? $item->notes,
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Insumo atualizado com sucesso.',
                'item' => $item->fresh(),
            ]);
        }

        return back()->with('success', 'Insumo atualizado com sucesso.');
    }

    /**
     * Importação em lote de insumos com saldo atual, mínimo e custo médio.
     */
    public function import(Request $request, InventoryStockService $stockService): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.category' => 'nullable|string|max:100',
            'items.*.unit' => 'nullable|string|max:20',
            'items.*.current_quantity' => 'nullable|numeric|min:0',
            'items.*.minimum_quantity' => 'nullable|numeric|min:0',
            'items.*.average_unit_cost' => 'nullable|numeric|min:0',
            'items.*.notes' => 'nullable|string',
        ]);

        $importedCount = $stockService->importBatch($validated['items']);

        $descriptions = array_values(array_unique(array_column($validated['items'], 'description')));
        $items = InventoryItem::whereIn('description', $descriptions)
            ->latest()
            ->get();

        if ($request->wantsJson()) {
            return response()->json([
                'message' => "{$importedCount} insumo(s) importado(s) com sucesso.",
                'imported_count' => $importedCount,
                'items' => $items,
            ]);
        }

        return back()->with('success', "{$importedCount} insumo(s) importado(s) com sucesso.");
    }
}
