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
     * Normaliza e valida a localização de custódia do estoque.
     */
    public function normalizeLocation(?string $location): string
    {
        $normalized = strtolower(trim((string) $location));

        if ($normalized === '' || $normalized === InventoryItem::LOCATION_INTERNAL) {
            return InventoryItem::LOCATION_INTERNAL;
        }

        if ($normalized === InventoryItem::LOCATION_EXTERNAL) {
            return InventoryItem::LOCATION_EXTERNAL;
        }

        throw new InvalidArgumentException('Localização de estoque inválida.');
    }

    /**
     * Cadastra um novo insumo com saldo inicial zero e ID numérico único automático.
     *
     * @param  array<string, mixed>  $data
     */
    public function createItem(array $data): InventoryItem
    {
        $location = $this->normalizeLocation($data['location'] ?? InventoryItem::LOCATION_INTERNAL);

        return InventoryItem::create([
            'description' => $data['description'],
            'category' => $data['category'],
            'unit' => $data['unit'] ?? 'un',
            'location' => $location,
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
     * Processa importação em lote de insumos para uma localização de custódia específica.
     *
     * @param  array<int, array<string, mixed>>  $items
     */
    public function importBatch(array $items, string $defaultLocation = InventoryItem::LOCATION_INTERNAL): int
    {
        $resolvedDefaultLocation = $this->normalizeLocation($defaultLocation);
        $processed = 0;

        DB::transaction(function () use ($items, $resolvedDefaultLocation, &$processed) {
            foreach ($items as $itemData) {
                if (empty($itemData['description'])) {
                    continue;
                }

                $itemLocation = isset($itemData['location'])
                    ? $this->normalizeLocation((string) $itemData['location'])
                    : $resolvedDefaultLocation;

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
                    [
                        'description' => $itemData['description'],
                        'location' => $itemLocation,
                    ],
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

            $location = $item->location ?: InventoryItem::LOCATION_INTERNAL;

            $movement = new InventoryMovement([
                'inventory_item_id' => $item->id,
                'user_id' => auth()->id() ?? $attributes['user_id'] ?? null,
                'type' => 'entry',
                'location' => $location,
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'total_cost' => round($quantity * $unitCost, 2),
                'destination_type' => $location === InventoryItem::LOCATION_EXTERNAL ? 'external_team' : 'internal',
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
            $location = $item->location ?: InventoryItem::LOCATION_INTERNAL;

            $movement = new InventoryMovement([
                'inventory_item_id' => $item->id,
                'user_id' => auth()->id() ?? $destinationData['user_id'] ?? null,
                'type' => 'exit',
                'location' => $location,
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

    /**
     * Transfere saldo diretamente entre Almoxarifado Interno e Equipe Externa (ida ou volta),
     * criando automaticamente o insumo correspondente na lista de destino caso ainda não exista.
     *
     * @param  array<string, mixed>  $attributes
     * @return array{
     *     source_item: InventoryItem,
     *     target_item: InventoryItem,
     *     outgoing_movement: InventoryMovement,
     *     incoming_movement: InventoryMovement
     * }
     */
    public function transferBetweenLocations(
        int $sourceItemId,
        float $quantity,
        ?int $targetItemId = null,
        array $attributes = []
    ): array {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('A quantidade para transferência deve ser maior que zero.');
        }

        return DB::transaction(function () use ($sourceItemId, $quantity, $targetItemId, $attributes): array {
            /** @var InventoryItem $sourceItem */
            $sourceItem = InventoryItem::where('id', $sourceItemId)->lockForUpdate()->firstOrFail();

            if ($quantity > (float) $sourceItem->current_quantity) {
                throw new InvalidArgumentException('Saldo insuficiente para transferir a quantidade solicitada.');
            }

            $fromLocation = $this->normalizeLocation($sourceItem->location);
            $toLocation = $fromLocation === InventoryItem::LOCATION_INTERNAL
                ? InventoryItem::LOCATION_EXTERNAL
                : InventoryItem::LOCATION_INTERNAL;

            if ($targetItemId !== null) {
                /** @var InventoryItem $targetItem */
                $targetItem = InventoryItem::where('id', $targetItemId)->lockForUpdate()->firstOrFail();

                if ($this->normalizeLocation($targetItem->location) !== $toLocation) {
                    throw new InvalidArgumentException('O insumo de destino precisa pertencer à outra lista de estoque.');
                }
            } else {
                $normalizedDescription = mb_strtolower(trim($sourceItem->description));

                $targetItem = InventoryItem::query()
                    ->where('location', $toLocation)
                    ->whereRaw('LOWER(TRIM(description)) = ?', [$normalizedDescription])
                    ->where('unit', $sourceItem->unit)
                    ->lockForUpdate()
                    ->first();

                if (! $targetItem instanceof InventoryItem) {
                    $targetItem = InventoryItem::create([
                        'description' => $sourceItem->description,
                        'category' => $sourceItem->category,
                        'unit' => $sourceItem->unit,
                        'location' => $toLocation,
                        'current_quantity' => 0.0,
                        'minimum_quantity' => 0.0,
                        'average_unit_cost' => (float) $sourceItem->average_unit_cost,
                        'notes' => $sourceItem->notes,
                        'thumbnail_disk' => $sourceItem->thumbnail_disk,
                        'thumbnail_path' => $sourceItem->thumbnail_path,
                        'thumbnail_source_url' => $sourceItem->thumbnail_source_url,
                    ]);
                } elseif (! filled($targetItem->thumbnail_path) && filled($sourceItem->thumbnail_path)) {
                    $targetItem->thumbnail_disk = $sourceItem->thumbnail_disk;
                    $targetItem->thumbnail_path = $sourceItem->thumbnail_path;
                    $targetItem->thumbnail_source_url = $sourceItem->thumbnail_source_url;
                }
            }

            $unitCost = (float) $sourceItem->average_unit_cost;
            $totalCost = round($quantity * $unitCost, 2);

            // Deduz saldo na origem
            $sourceItem->current_quantity = round((float) $sourceItem->current_quantity - $quantity, 4);
            $sourceItem->save();

            // Soma saldo e atualiza custo médio ponderado no destino
            $targetCurrentValue = (float) $targetItem->current_quantity * (float) $targetItem->average_unit_cost;
            $transferValue = $quantity * $unitCost;
            $newTargetQuantity = round((float) $targetItem->current_quantity + $quantity, 4);
            $newTargetAverageCost = $newTargetQuantity > 0
                ? ($targetCurrentValue + $transferValue) / $newTargetQuantity
                : $unitCost;

            $targetItem->current_quantity = $newTargetQuantity;
            $targetItem->average_unit_cost = round($newTargetAverageCost, 4);
            $targetItem->save();

            $userId = auth()->id() ?? $attributes['user_id'] ?? null;
            $responsibleName = isset($attributes['responsible_name'])
                ? trim((string) $attributes['responsible_name'])
                : '';
            $notes = isset($attributes['notes'])
                ? trim((string) $attributes['notes'])
                : '';

            $destinationType = $toLocation === InventoryItem::LOCATION_EXTERNAL ? 'external_team' : 'internal';

            $outgoingMovement = new InventoryMovement([
                'inventory_item_id' => $sourceItem->id,
                'user_id' => $userId,
                'type' => 'transfer_out',
                'location' => $fromLocation,
                'counterparty_location' => $toLocation,
                'counterparty_item_id' => $targetItem->id,
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'total_cost' => $totalCost,
                'destination_type' => $destinationType,
                'other_destination_notes' => $notes !== '' ? $notes : null,
                'responsible_name' => $responsibleName !== '' ? $responsibleName : null,
            ]);

            $incomingMovement = new InventoryMovement([
                'inventory_item_id' => $targetItem->id,
                'user_id' => $userId,
                'type' => 'transfer_in',
                'location' => $toLocation,
                'counterparty_location' => $fromLocation,
                'counterparty_item_id' => $sourceItem->id,
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'total_cost' => $totalCost,
                'destination_type' => $destinationType,
                'other_destination_notes' => $notes !== '' ? $notes : null,
                'responsible_name' => $responsibleName !== '' ? $responsibleName : null,
            ]);

            if (Schema::hasTable('inventory_movements')) {
                $outgoingMovement->save();
                $incomingMovement->save();
            }

            return [
                'source_item' => $sourceItem->fresh() ?? $sourceItem,
                'target_item' => $targetItem->fresh() ?? $targetItem,
                'outgoing_movement' => $outgoingMovement,
                'incoming_movement' => $incomingMovement,
            ];
        });
    }
}
