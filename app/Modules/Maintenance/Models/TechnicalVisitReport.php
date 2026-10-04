<?php

namespace App\Modules\Maintenance\Models;

use App\Models\Team;
use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TechnicalVisitReport extends Model
{
    protected $table = 'technical_visit_reports';

    protected $fillable = [
        'team_id',
        'project_id',
        'visit_id',
        'ticket_id',
        'technician_name',
        'visit_date',
        'checklist',
        'measurements',
        'observations',
        'status',
    ];

    protected $casts = [
        'visit_date' => 'date',
        'checklist' => 'array',
        'measurements' => 'array',
    ];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function visit(): BelongsTo
    {
        return $this->belongsTo(MaintenanceVisit::class, 'visit_id');
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(SupportTicket::class, 'ticket_id');
    }
}
