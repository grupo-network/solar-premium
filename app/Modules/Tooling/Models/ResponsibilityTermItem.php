<?php

namespace App\Modules\Tooling\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ResponsibilityTermItem extends Model
{
    protected $table = 'responsibility_term_items';

    protected $fillable = [
        'responsibility_term_id',
        'tool_id',
        'status',
        'returned_at',
        'damage_notes',
    ];

    protected $casts = [
        'returned_at' => 'datetime',
    ];

    /**
     * @return BelongsTo<ResponsibilityTerm, $this>
     */
    public function term(): BelongsTo
    {
        return $this->belongsTo(ResponsibilityTerm::class, 'responsibility_term_id');
    }

    /**
     * @return BelongsTo<Tool, $this>
     */
    public function tool(): BelongsTo
    {
        return $this->belongsTo(Tool::class, 'tool_id');
    }
}
