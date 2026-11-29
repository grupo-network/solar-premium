<?php

namespace App\Modules\Inventory\Services;

use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Models\InventoryMovement;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;

class InventoryStockService
{
    /**
     * Cadastra um novo insumo com saldo inicial zero e ID numérico único automático.
     *
     * @param  array<string, mixed>  $data
     */
    public function createItem(array $data): InventoryItem
    {
        return InventoryItem::create([
            'description' => $data['description'],
            'category' => $data['category'],
            'unit' => $data['unit'] ?? 'un',
            'current_quantity' => 0.0,
            'minimum_quantity' => (float) ($data['minimum_quantity'] ?? 0.0),
            'average_unit_cost' => (float) ($data['average_unit_cost'] ?? 0.0),
            'notes' => $data['notes'] ?? null,
            'thumbnail_disk' => $data['thumbnail_disk'] ?? null,
            'thumbnail_path' => $data['thumbnail_path'] ?? null,
            'thumbnail_source_url' => $data['thumbnail_source_url'] ?? null,
        ]);
    }

    /**
     * Processa importação em lote de insumos.
     *
     * @param  array<int, array<string, mixed>>  $items
     */
    public function importBatch(array $items): int
    {
        $processed = 0;

        DB::transaction(function () use ($items, &$processed) {
            foreach ($items as $itemData) {
                if (empty($itemData['description'])) {
                    continue;
                }

                $attributes = [
                    'category' => $itemData['category'] ?? 'Geral',
                    'unit' => $itemData['unit'] ?? 'un',
                    'minimum_quantity' => max(0.0, (float) ($itemData['minimum_quantity'] ?? 0.0)),
                    'average_unit_cost' => max(0.0, (float) ($itemData['average_unit_cost'] ?? 0.0)),
                ];

                if (array_key_exists('notes', $itemData)) {
                    $normalizedNotes = trim((string) ($itemData['notes'] ?? ''));
                    $attributes['notes'] = $normalizedNotes !== '' ? $normalizedNotes : null;
                }

                if (array_key_exists('current_quantity', $itemData) && $itemData['current_quantity'] !== null && $itemData['current_quantity'] !== '') {
                    $attributes['current_quantity'] = max(0.0, (float) $itemData['current_quantity']);
                }

                if (filled($itemData['thumbnail_path'] ?? null)) {
                    $attributes['thumbnail_disk'] = (string) ($itemData['thumbnail_disk'] ?? 'local');
                    $attributes['thumbnail_path'] = (string) $itemData['thumbnail_path'];
                    $attributes['thumbnail_source_url'] = isset($itemData['thumbnail_source_url'])
                        ? (string) $itemData['thumbnail_source_url']
                        : null;
                }

                InventoryItem::updateOrCreate(
                    ['description' => $itemData['description']],
                    $attributes
                );

                $processed++;
            }
        });

        return $processed;
    }

    /**
     * Registra entrada de estoque recalculando custo médio ponderado sob lock pessimista.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function applyStockEntry(int $itemId, float $quantity, float $unitCost = 0.0, array $attributes = []): ?InventoryMovement
    {
        return DB::transaction(function () use ($itemId, $quantity, $unitCost, $attributes) {
            /** @var InventoryItem $item */
            $item = InventoryItem::where('id', $itemId)->lockForUpdate()->firstOrFail();

            $currentTotalValue = (float) $item->current_quantity * (float) $item->average_unit_cost;
            $entryTotalValue = $quantity * $unitCost;
            $newQuantity = (float) $item->current_quantity + $quantity;

            $newAverageCost = $newQuantity > 0 ? ($currentTotalValue + $entryTotalValue) / $newQuantity : $unitCost;

            $item->current_quantity = $newQuantity;
            $item->average_unit_cost = round($newAverageCost, 4);
            $item->save();

            $movement = new InventoryMovement([
                'inventory_item_id' => $item->id,
                'user_id' => auth()->id() ?? $attributes['user_id'] ?? null,
                'type' => 'entry',
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'total_cost' => round($quantity * $unitCost, 2),
                'destination_type' => 'internal',
                'supplier' => $attributes['supplier'] ?? null,
                'invoice_number' => $attributes['invoice_number'] ?? null,
            ]);

            if (Schema::hasTable('inventory_movements')) {
                $movement->save();
            }

            return $movement;
        });
    }

    /**
     * Registra saída de estoque com bloqueio de saldo negativo e validação de destinos.
     *
     * @param  array<string, mixed>  $destinationData
     */
    public function applyStockExit(int $itemId, float $quantity, array $destinationData = []): InventoryMovement
    {
        return DB::transaction(function () use ($itemId, $quantity, $destinationData) {
            /** @var InventoryItem $item */
            $item = InventoryItem::where('id', $itemId)->lockForUpdate()->firstOrFail();

            if ($quantity > (float) $item->current_quantity) {
                throw new InvalidArgumentException('Saldo insuficiente para atender a quantidade solicitada');
            }

            $destinationType = $destinationData['destination_type'] ?? 'internal';

            if ($destinationType === 'other') {
                $notes = trim($destinationData['other_destination_notes'] ?? '');
                if ($notes === '') {
                    throw new InvalidArgumentException('Justificativa obrigatória para movimentação com destino outro fim');
                }
            }

            $item->current_quantity = (float) $item->current_quantity - $quantity;
            $item->save();

            $unitCost = (float) $item->average_unit_cost;
            $totalCost = round($quantity * $unitCost, 2);

            $movement = new InventoryMovement([
                'inventory_item_id' => $item->id,
                'user_id' => auth()->id() ?? $destinationData['user_id'] ?? null,
                'type' => 'exit',
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'total_cost' => $totalCost,
                'destination_type' => $destinationType,
                'project_id' => $destinationData['project_id'] ?? null,
                'other_destination_notes' => $destinationData['other_destination_notes'] ?? null,
            ]);

            if (Schema::hasTable('inventory_movements')) {
                $movement->save();
            }

            return $movement;
        });
    }
}
