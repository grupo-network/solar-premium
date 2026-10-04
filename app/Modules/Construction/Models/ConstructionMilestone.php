<?php

namespace App\Modules\Construction\Models;

use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConstructionMilestone extends Model
{
    protected $fillable = [
        'id',
        'project_id',
        'title',
        'weight_percentage',
        'progress_percentage',
        'due_date',
        'order_index',
    ];

    protected $casts = [
        'weight_percentage' => 'float',
        'progress_percentage' => 'float',
        'due_date' => 'date',
        'order_index' => 'integer',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
