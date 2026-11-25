<?php

namespace App\Modules\Construction\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RdoPhoto extends Model
{
    protected $fillable = [
        'daily_work_report_id',
        'storage_disk',
        'photo_path',
        'original_name',
        'mime_type',
        'caption',
        'size_kb',
    ];

    protected $casts = [
        'size_kb' => 'integer',
    ];

    public function dailyWorkReport(): BelongsTo
    {
        return $this->belongsTo(DailyWorkReport::class);
    }
}
