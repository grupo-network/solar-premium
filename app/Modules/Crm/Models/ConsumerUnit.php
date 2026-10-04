<?php

namespace App\Modules\Crm\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ConsumerUnit extends Model
{
    protected $fillable = [
        'lead_id',
        'opportunity_id',
        'distributor',
        'code',
        'tariff_class',
        'avg_consumption_kwh',
        'sun_peak_hours',
        'performance_ratio',
    ];

    protected $casts = [
        'avg_consumption_kwh' => 'float',
        'sun_peak_hours' => 'float',
        'performance_ratio' => 'float',
    ];

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    public function opportunity(): BelongsTo
    {
        return $this->belongsTo(Opportunity::class);
    }
}
