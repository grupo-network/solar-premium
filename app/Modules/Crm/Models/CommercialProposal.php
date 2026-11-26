<?php

namespace App\Modules\Crm\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CommercialProposal extends Model
{
    protected $fillable = [
        'opportunity_id',
        'lead_id',
        'code',
        'option_name',
        'system_kwp',
        'estimated_monthly_generation_kwh',
        'module_brand',
        'module_count',
        'inverter_brand',
        'inverter_count',
        'inverter_model',
        'inverter_type',
        'total_amount',
        'status',
        'pdf_path',
        'proposal_data',
    ];

    protected $casts = [
        'system_kwp' => 'float',
        'estimated_monthly_generation_kwh' => 'float',
        'module_count' => 'integer',
        'inverter_count' => 'integer',
        'total_amount' => 'float',
        'proposal_data' => 'array',
    ];

    /**
     * @return BelongsTo<Opportunity, $this>
     */
    public function opportunity(): BelongsTo
    {
        return $this->belongsTo(Opportunity::class);
    }

    /**
     * @return BelongsTo<Lead, $this>
     */
    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }
}
