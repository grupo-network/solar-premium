<?php

namespace App\Modules\Inventory\Models;

use App\Support\CloudflareR2StorageService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryItem extends Model
{
    public const LOCATION_INTERNAL = 'internal';

    public const LOCATION_EXTERNAL = 'external';

    /** @var array<int, string> */
    public const LOCATIONS = [
        self::LOCATION_INTERNAL,
        self::LOCATION_EXTERNAL,
    ];

    protected $table = 'inventory_items';

    protected $fillable = [
        'description',
        'category',
        'unit',
        'location',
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
     * Prioriza entrega direta pelo Cloudflare R2 para evitar chamadas ao PHP.
     */
    public function thumbnailUrl(): ?string
    {
        if (! filled($this->thumbnail_path)) {
            return null;
        }

        $version = $this->updated_at?->getTimestamp() ?? 0;

        $directUrl = app(CloudflareR2StorageService::class)->resolveDirectUrl(
            $this->thumbnail_disk,
            $this->thumbnail_path,
            $version
        );

        if ($directUrl !== null) {
            return $directUrl;
        }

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
