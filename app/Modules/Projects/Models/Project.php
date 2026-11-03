<?php

namespace App\Modules\Projects\Models;

use App\Models\User;
use App\Modules\Crm\Models\CommercialProposal;
use App\Modules\Crm\Models\ConsumerUnit;
use App\Modules\Crm\Models\Opportunity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    protected $fillable = [
        'id',
        'code',
        'client_name',
        'consumer_unit_id',
        'consumer_unit_code',
        'approved_proposal_id',
        'opportunity_id',
        'responsible_engineer_id',
        'power_kwp',
        'status',
        'address',
        'city',
        'state',
    ];

    protected $casts = [
        'power_kwp' => 'float',
    ];

    public const MACRO_STATUSES = [
        'Engenharia',
        'Em Obra',
        'Concluído',
        'Pós-Venda',
        // Compatibilidade retroativa de status macro
        'Em Engenharia',
        'Em Homologacao',
        'Em Suprimentos',
        'Comissionamento',
        'Concluido',
        'Pos-Venda',
    ];

    public function responsibleEngineer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responsible_engineer_id');
    }

    public function approvedProposal(): BelongsTo
    {
        return $this->belongsTo(CommercialProposal::class, 'approved_proposal_id');
    }

    public function consumerUnit(): BelongsTo
    {
        return $this->belongsTo(ConsumerUnit::class);
    }

    public function opportunity(): BelongsTo
    {
        return $this->belongsTo(Opportunity::class);
    }

    public function assignedEngineers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_engineers', 'project_id', 'user_id')
            ->withTimestamps();
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(ProjectAuditLog::class);
    }
}
