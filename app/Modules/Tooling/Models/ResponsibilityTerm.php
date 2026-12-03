<?php

namespace App\Modules\Tooling\Models;

use App\Models\User;
use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class ResponsibilityTerm extends Model
{
    protected $table = 'responsibility_terms';

    protected $fillable = [
        'term_number',
        'issuer_id',
        'requester_id',
        'requester_name',
        'requester_document',
        'destination_type',
        'project_id',
        'destination_notes',
        'issued_at',
        'expected_return_at',
        'status',
        'pdf_path',
        'notes',
    ];

    protected $casts = [
        'issued_at' => 'datetime',
        'expected_return_at' => 'datetime',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function issuer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'issuer_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'project_id');
    }

    /**
     * @return HasMany<ResponsibilityTermItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(ResponsibilityTermItem::class, 'responsibility_term_id');
    }

    /**
     * @return HasManyThrough<Tool, ResponsibilityTermItem, $this>
     */
    public function tools(): HasManyThrough
    {
        return $this->hasManyThrough(
            Tool::class,
            ResponsibilityTermItem::class,
            'responsibility_term_id',
            'id',
            'id',
            'tool_id'
        );
    }
}
