<?php

namespace App\Modules\Maintenance\Models;

use App\Models\Team;
use App\Modules\Projects\Models\Project;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MaintenanceContract extends Model
{
    protected $table = 'maintenance_contracts';

    protected $fillable = [
        'team_id',
        'project_id',
        'contract_number',
        'client_name',
        'periodicity',
        'scope',
        'recurring_value',
        'start_date',
        'renewal_date',
        'status',
        'notes',
    ];

    protected $casts = [
        'scope' => 'array',
        'recurring_value' => 'float',
        'start_date' => 'date',
        'renewal_date' => 'date',
    ];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function visits(): HasMany
    {
        return $this->hasMany(MaintenanceVisit::class, 'contract_id');
    }

    public function isRenewalNear(): bool
    {
        if (! $this->renewal_date || $this->status !== 'ativo') {
            return false;
        }

        $now = Carbon::now();
        $daysUntilRenewal = $now->diffInDays($this->renewal_date, false);

        return $daysUntilRenewal >= 0 && $daysUntilRenewal <= 30;
    }
}
