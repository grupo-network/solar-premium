<?php

namespace App\Modules\Tooling\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tool extends Model
{
    protected $table = 'tools';

    protected $fillable = [
        'patrimony_code',
        'name',
        'category',
        'serial_number',
        'status',
        'current_holder_id',
        'current_responsibility_term_id',
        'notes',
    ];

    public function currentHolder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'current_holder_id');
    }

    public function currentTerm(): BelongsTo
    {
        return $this->belongsTo(ResponsibilityTerm::class, 'current_responsibility_term_id');
    }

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
