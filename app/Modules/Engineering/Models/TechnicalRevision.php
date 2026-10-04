<?php

namespace App\Modules\Engineering\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TechnicalRevision extends Model
{
    protected $fillable = [
        'id',
        'document_id',
        'technical_document_id',
        'revision_code',
        'is_current',
        'status',
        'file_path',
        'file_size_bytes',
        'mime_type',
        'change_notes',
        'uploaded_by',
    ];

    protected $casts = [
        'is_current' => 'boolean',
        'file_size_bytes' => 'integer',
    ];

    public function document(): BelongsTo
    {
        return $this->belongsTo(TechnicalDocument::class, 'technical_document_id');
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
