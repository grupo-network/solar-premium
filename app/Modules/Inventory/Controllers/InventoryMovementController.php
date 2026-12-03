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
     * Listagem histórica em timeline de movimentações de estoque com filtros opcionais.
     */
    public function index(Request $request): JsonResponse
    {
        $query = InventoryMovement::query()
            ->with(['item', 'user', 'project'])
            ->latest();

        if ($request->filled('inventory_item_id')) {
            $query->where('inventory_item_id', (int) $request->query('inventory_item_id'));
        }

        if ($request->filled('type') && in_array($request->query('type'), ['entry', 'exit'], true)) {
            $query->where('type', (string) $request->query('type'));
        }

        if ($request->filled('destination_type') && in_array($request->query('destination_type'), ['project', 'internal', 'other'], true)) {
            $query->where('destination_type', (string) $request->query('destination_type'));
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->query('search'));
            $query->where(function ($q) use ($search) {
                $q->where('supplier', 'like', "%{$search}%")
                    ->orWhere('invoice_number', 'like', "%{$search}%")
                    ->orWhere('other_destination_notes', 'like', "%{$search}%")
                    ->orWhereHas('item', function ($itemQuery) use ($search) {
                        $itemQuery->where('description', 'like', "%{$search}%")
                            ->orWhere('category', 'like', "%{$search}%");
                    })
                    ->orWhereHas('project', function ($projectQuery) use ($search) {
                        $projectQuery->where('code', 'like', "%{$search}%")
                            ->orWhere('client_name', 'like', "%{$search}%");
                    });
            });
        }

        $limit = max(1, min(200, (int) $request->query('limit', 100)));

        $movements = $query
            ->limit($limit)
            ->get()
            ->map(fn (InventoryMovement $movement): array => self::serializeMovement($movement))
            ->values();

        return response()->json([
            'data' => $movements,
            'total' => $movements->count(),
        ]);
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

            if ($movement instanceof InventoryMovement) {
                $movement->load(['item', 'user', 'project']);
            }

            if ($request->wantsJson()) {
                return response()->json([
                    'message' => 'Movimentação realizada com sucesso.',
                    'movement' => $movement instanceof InventoryMovement ? self::serializeMovement($movement) : null,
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

    /**
     * Padroniza um evento de movimentação do almoxarifado para a timeline vertical.
     *
     * @return array{
     *     id: int,
     *     inventory_item_id: int,
     *     item_description: string,
     *     item_category: string,
     *     item_unit: string,
     *     item_thumbnail_url: ?string,
     *     type: string,
     *     quantity: float,
     *     unit_cost: float,
     *     total_cost: float,
     *     destination_type: string,
     *     project_id: ?int,
     *     project_code: ?string,
     *     project_client_name: ?string,
     *     other_destination_notes: ?string,
     *     supplier: ?string,
     *     invoice_number: ?string,
     *     user_name: ?string,
     *     occurred_at: string
     * }
     */
    public static function serializeMovement(InventoryMovement $movement): array
    {
        return [
            'id' => (int) $movement->id,
            'inventory_item_id' => (int) $movement->inventory_item_id,
            'item_description' => $movement->item->description ?? 'Insumo removido',
            'item_category' => $movement->item->category ?? 'Geral',
            'item_unit' => $movement->item->unit ?? 'un',
            'item_thumbnail_url' => $movement->item?->thumbnailUrl(),
            'type' => (string) $movement->type,
            'quantity' => (float) $movement->quantity,
            'unit_cost' => (float) $movement->unit_cost,
            'total_cost' => (float) $movement->total_cost,
            'destination_type' => (string) ($movement->destination_type ?: 'internal'),
            'project_id' => $movement->project_id ? (int) $movement->project_id : null,
            'project_code' => $movement->project?->code,
            'project_client_name' => $movement->project?->client_name,
            'other_destination_notes' => $movement->other_destination_notes,
            'supplier' => $movement->supplier,
            'invoice_number' => $movement->invoice_number,
            'user_name' => $movement->user?->name,
            'occurred_at' => $movement->created_at?->toIso8601String() ?? now()->toIso8601String(),
        ];
    }
}
