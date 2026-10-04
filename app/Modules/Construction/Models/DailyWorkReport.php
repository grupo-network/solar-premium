<?php

namespace App\Modules\Construction\Models;

use App\Models\User;
use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailyWorkReport extends Model
{
    protected $fillable = [
        'id',
        'project_id',
        'submitted_by',
        'reviewed_by',
        'report_date',
        'weather_morning',
        'weather_afternoon',
        'headcount',
        'completed_services',
        'status',
        'review_notes',
        'photos',
    ];

    protected $casts = [
        'report_date' => 'date',
        'headcount' => 'integer',
        'photos' => 'array',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function submitter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function photoRecords(): HasMany
    {
        return $this->hasMany(RdoPhoto::class);
    }
}
