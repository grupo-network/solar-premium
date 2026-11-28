<?php

namespace App\Modules\Inventory\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryItem extends Model
{
    protected $table = 'inventory_items';

    protected $fillable = [
        'description',
        'category',
        'unit',
        'current_quantity',
        'minimum_quantity',
        'average_unit_cost',
        'notes',
        'thumbnail_disk',
        'thumbnail_path',
        'thumbnail_source_url',
    ];

    protected $casts = [
        'current_quantity' => 'float',
        'minimum_quantity' => 'float',
        'average_unit_cost' => 'float',
    ];

    /**
     * Retorna a URL de exibição da thumbnail quando houver imagem armazenada.
     */
    public function thumbnailUrl(): ?string
    {
        if (! filled($this->thumbnail_path)) {
            return null;
        }

        $version = $this->updated_at->timestamp ?? 0;

        return "/api/inventory/items/{$this->id}/thumbnail?v={$version}";
    }

    /**
     * Identifica estado de estoque crítico quando quantidade <= mínimo e mínimo > 0.
     * Mínimo = 0 isenta de alerta (DEC-004).
     */
    public function hasCriticalStock(): bool
    {
        if ((float) $this->minimum_quantity <= 0.0) {
            return false;
        }

        return (float) $this->current_quantity <= (float) $this->minimum_quantity;
    }

    /**
     * @return HasMany<InventoryMovement, $this>
     */
    public function movements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class, 'inventory_item_id');
    }
}
