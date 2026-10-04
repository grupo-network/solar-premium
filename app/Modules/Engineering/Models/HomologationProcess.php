<?php

namespace App\Modules\Engineering\Models;

use App\Modules\Projects\Models\Project;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HomologationProcess extends Model
{
    protected $fillable = [
        'id',
        'project_id',
        'distributor',
        'current_stage',
        'is_in_requirement',
        'deadline_at',
        'official_letter_path',
        'requirement_notes',
    ];

    protected $casts = [
        'is_in_requirement' => 'boolean',
        'deadline_at' => 'datetime',
    ];

    public const STAGES = [
        'Solicitacao de Acesso',
        'Analise de Acesso',
        'Parecer de Acesso Emitido',
        'Ajuste de Canteiro',
        'Solicitacao de Vistoria',
        'Vistoria Concessionaria',
        'Aprovado e Conectado',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
