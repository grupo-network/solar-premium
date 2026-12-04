<?php

namespace App\Modules\Tooling\Models;

use App\Models\User;
use App\Support\CloudflareR2StorageService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tool extends Model
{
    protected $table = 'tools';

    protected $fillable = [
        'name',
        'category',
        'serial_number',
        'status',
        'current_holder_id',
        'current_responsibility_term_id',
        'notes',
        'thumbnail_disk',
        'thumbnail_path',
        'thumbnail_source_url',
    ];

    /**
     * Retorna a URL de exibição da thumbnail quando houver foto armazenada.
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

        return "/api/tools/{$this->id}/thumbnail?v={$version}";
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function currentHolder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'current_holder_id');
    }

    /**
     * @return BelongsTo<ResponsibilityTerm, $this>
     */
    public function currentTerm(): BelongsTo
    {
        return $this->belongsTo(ResponsibilityTerm::class, 'current_responsibility_term_id');
    }

    /**
     * @return HasMany<ResponsibilityTermItem, $this>
     */
    public function termItems(): HasMany
    {
        return $this->hasMany(ResponsibilityTermItem::class, 'tool_id');
    }

    public function isAvailable(): bool
    {
        return $this->status === 'available';
    }

    public function isInField(): bool
    {
        return $this->status === 'in_field';
    }

    public function isMaintenance(): bool
    {
        return $this->status === 'maintenance';
    }
}
