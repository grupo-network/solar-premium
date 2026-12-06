<?php

namespace App\Modules\Inventory\Models;

use App\Models\User;
use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryMovement extends Model
{
    protected $table = 'inventory_movements';

    protected $fillable = [
        'inventory_item_id',
        'user_id',
        'type',
        'location',
        'counterparty_location',
        'counterparty_item_id',
        'quantity',
        'unit_cost',
        'total_cost',
        'destination_type',
        'project_id',
        'other_destination_notes',
        'responsible_name',
        'supplier',
        'invoice_number',
    ];

    protected $casts = [
        'quantity' => 'float',
        'unit_cost' => 'float',
        'total_cost' => 'float',
    ];

    /**
     * @return BelongsTo<InventoryItem, $this>
     */
    public function item(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id');
    }

    /**
     * @return BelongsTo<InventoryItem, $this>
     */
    public function counterpartyItem(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'counterparty_item_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
