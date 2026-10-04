<?php

namespace App\Modules\Inventory\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Inventory\Models\InventoryMovement;
use App\Modules\Inventory\Services\InventoryStockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class InventoryMovementController extends Controller
{
    public function __construct(
        protected InventoryStockService $stockService
    ) {}

    /**
     * Listagem histórica de movimentações de estoque.
     */
    public function index(Request $request): JsonResponse
    {
        $movements = InventoryMovement::with(['item', 'user', 'project'])
            ->latest()
            ->paginate(50);

        return response()->json($movements);
    }

    /**
     * Registra movimentação de entrada ou saída com validação estrita de destino.
     */
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'inventory_item_id' => 'required|exists:inventory_items,id',
            'type' => 'required|in:entry,exit',
            'quantity' => 'required|numeric|min:0.0001',
            'unit_cost' => 'nullable|numeric|min:0',
            'destination_type' => 'required_if:type,exit|in:project,internal,other',
            'project_id' => 'required_if:destination_type,project|nullable|exists:projects,id',
            'other_destination_notes' => 'required_if:destination_type,other|nullable|string',
            'supplier' => 'nullable|string|max:255',
            'invoice_number' => 'nullable|string|max:100',
        ]);

        try {
            if ($validated['type'] === 'entry') {
                $movement = $this->stockService->applyStockEntry(
                    (int) $validated['inventory_item_id'],
                    (float) $validated['quantity'],
                    (float) ($validated['unit_cost'] ?? 0.0),
                    [
                        'supplier' => $validated['supplier'] ?? null,
                        'invoice_number' => $validated['invoice_number'] ?? null,
                    ]
                );
            } else {
                $movement = $this->stockService->applyStockExit(
                    (int) $validated['inventory_item_id'],
                    (float) $validated['quantity'],
                    [
                        'destination_type' => $validated['destination_type'],
                        'project_id' => $validated['project_id'] ?? null,
                        'other_destination_notes' => $validated['other_destination_notes'] ?? null,
                    ]
                );
            }

            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'Movimentação realizada com sucesso.',
                    'movement' => $movement,
                ], 201);
            }

            return back()->with('success', 'Movimentação realizada com sucesso.');
        } catch (InvalidArgumentException $e) {
            if ($request->wantsJson()) {
                return response()->json(['message' => $e->getMessage()], 422);
            }

            return back()->withErrors(['quantity' => $e->getMessage()]);
        }
    }
}
