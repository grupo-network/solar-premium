<?php

namespace App\Modules\Construction\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RdoPhoto extends Model
{
    protected $fillable = [
        'id',
        'daily_work_report_id',
        'photo_path',
        'caption',
        'size_kb',
    ];

    protected $casts = [
        'size_kb' => 'integer',
    ];

    public function report(): BelongsTo
    {
        return $this->belongsTo(DailyWorkReport::class, 'daily_work_report_id');
    }
}
