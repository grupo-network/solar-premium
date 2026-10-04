<?php

namespace App\Modules\Engineering\Models;

use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TechnicalDocument extends Model
{
    protected $fillable = [
        'id',
        'project_id',
        'title',
        'document_type',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function revisions(): HasMany
    {
        return $this->hasMany(TechnicalRevision::class);
    }

    public function currentRevision()
    {
        return $this->hasOne(TechnicalRevision::class)->where('is_current', true);
    }
}
