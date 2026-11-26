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
        'module_count',
        'module_power_w',
        'inverter_count',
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
        'module_count' => 'integer',
        'module_power_w' => 'integer',
        'inverter_count' => 'integer',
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

    public const LEAD_SOURCES = [
        'Indicação',
        'Inbound',
        'Outbound',
        'Parceiro',
        'Evento',
        'Outro',
    ];

    /**
     * @return BelongsTo<Lead, $this>
     */
    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function salesRep(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sales_rep_id');
    }

    /**
     * @return HasMany<CommercialProposal, $this>
     */
    public function proposals(): HasMany
    {
        return $this->hasMany(CommercialProposal::class)
            ->orderByDesc('created_at')
            ->orderByDesc('id');
    }

    /**
     * @return HasMany<OpportunityAttachment, $this>
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(OpportunityAttachment::class)
            ->orderByDesc('created_at')
            ->orderByDesc('id');
    }

    /**
     * @return HasMany<OpportunityActivity, $this>
     */
    public function activities(): HasMany
    {
        return $this->hasMany(OpportunityActivity::class)
            ->orderByDesc('created_at')
            ->orderByDesc('id');
    }
}
