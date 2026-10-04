<?php

namespace App\Modules\Maintenance\Models;

use App\Models\Team;
use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class MaintenanceVisit extends Model
{
    protected $table = 'maintenance_visits';

    protected $fillable = [
        'team_id',
        'project_id',
        'contract_id',
        'type',
        'scheduled_date',
        'technician_name',
        'status',
        'notes',
    ];

    protected $casts = [
        'scheduled_date' => 'date',
    ];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function contract(): BelongsTo
    {
        return $this->belongsTo(MaintenanceContract::class, 'contract_id');
    }

    public function report(): HasOne
    {
        return $this->hasOne(TechnicalVisitReport::class, 'visit_id');
    }
}
