<?php

namespace App\Modules\Inventory\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryItem extends Model
{
    protected $table = 'inventory_items';

    protected $fillable = [
        'code',
        'description',
        'category',
        'unit',
        'current_quantity',
        'minimum_quantity',
        'average_unit_cost',
        'notes',
    ];

    protected $casts = [
        'current_quantity' => 'float',
        'minimum_quantity' => 'float',
        'average_unit_cost' => 'float',
    ];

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

    public function movements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class, 'inventory_item_id');
    }
}
