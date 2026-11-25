<?php

namespace App\Modules\Crm\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Opportunity extends Model
{
    protected $fillable = [
        'code',
        'lead_id',
        'title',
        'status',
        'client_name',
        'city',
        'state',
        'consumption_kwh',
        'estimated_kwp',
        'estimated_value',
        'stage',
        'lead_source',
        'contact_name',
        'contact_phone',
        'contact_email',
        'consumer_unit_code',
        'distributor',
        'tariff_class',
        'contracted_demand',
        'installation_type',
        'notes',
        'is_archived',
        'sales_rep_id',
    ];

    protected $casts = [
        'consumption_kwh' => 'float',
        'estimated_kwp' => 'float',
        'estimated_value' => 'float',
        'is_archived' => 'boolean',
    ];

    public const STAGES = [
        'Prospecção',
        'Visita Técnica',
        'Proposta Enviada',
        'Negociação',
        'Contrato Assinado',
        'Perdido',
    ];

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    public function salesRep(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sales_rep_id');
    }

    public function proposals(): HasMany
    {
        return $this->hasMany(CommercialProposal::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(OpportunityAttachment::class)->latest();
    }

    public function activities(): HasMany
    {
        return $this->hasMany(OpportunityActivity::class)->latest();
    }
}
