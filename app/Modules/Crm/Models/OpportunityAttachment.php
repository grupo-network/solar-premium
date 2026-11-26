<?php

namespace App\Modules\Crm\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OpportunityAttachment extends Model
{
    protected $fillable = [
        'opportunity_id',
        'uploaded_by',
        'name',
        'category',
        'mime_type',
        'size_bytes',
        'storage_disk',
        'storage_path',
    ];

    protected $casts = [
        'size_bytes' => 'integer',
    ];

    /**
     * @return BelongsTo<Opportunity, $this>
     */
    public function opportunity(): BelongsTo
    {
        return $this->belongsTo(Opportunity::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
