<?php

namespace App\Modules\Inventory\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Inventory\Models\InventoryItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class InventoryItemController extends Controller
{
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
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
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
            'code' => 'required|string|max:100|unique:inventory_items,code',
            'description' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:20',
            'minimum_quantity' => 'nullable|numeric|min:0',
            'average_unit_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $item = InventoryItem::create([
            'code' => strtoupper($validated['code']),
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
                'item' => $item,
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
            'code' => 'required|string|max:100|unique:inventory_items,code,'.$item->id,
            'description' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:20',
            'minimum_quantity' => 'nullable|numeric|min:0',
            'average_unit_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        $item->update([
            'code' => strtoupper($validated['code']),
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
                'item' => $item,
            ]);
        }

        return back()->with('success', 'Insumo atualizado com sucesso.');
    }
}
