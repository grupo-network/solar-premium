<?php

namespace App\Modules\Maintenance\Models;

use App\Models\Team;
use App\Modules\Projects\Models\Project;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SupportTicket extends Model
{
    protected $table = 'support_tickets';

    protected $fillable = [
        'team_id',
        'project_id',
        'ticket_number',
        'title',
        'description',
        'origin_channel',
        'priority',
        'sla_due_at',
        'assigned_to',
        'status',
        'resolution_notes',
        'resolved_at',
    ];

    protected $casts = [
        'sla_due_at' => 'datetime',
        'resolved_at' => 'datetime',
    ];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function reports(): HasMany
    {
        return $this->hasMany(TechnicalVisitReport::class, 'ticket_id');
    }

    public function isSlaBreached(): bool
    {
        if ($this->status === 'resolvido' || ! $this->sla_due_at) {
            return false;
        }

        return Carbon::now()->greaterThan($this->sla_due_at);
    }

    public static function calculateSlaDueAt(string $priority): Carbon
    {
        $hours = match ($priority) {
            'critica' => 24,
            'alta' => 48,
            'media' => 72,
            'baixa' => 120,
            default => 72,
        };

        return Carbon::now()->addHours($hours);
    }
}
