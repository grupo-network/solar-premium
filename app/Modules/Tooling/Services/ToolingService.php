<?php

namespace App\Modules\Tooling\Services;

use App\Modules\Tooling\Models\ResponsibilityTerm;
use App\Modules\Tooling\Models\ResponsibilityTermItem;
use App\Modules\Tooling\Models\Tool;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class ToolingService
{
    /**
     * Cadastra nova ferramenta patrimonial.
     */
    public function createTool(array $data): Tool
    {
        return Tool::create([
            'patrimony_code' => $data['patrimony_code'],
            'name' => $data['name'],
            'category' => $data['category'],
            'serial_number' => $data['serial_number'] ?? null,
            'status' => $data['status'] ?? 'available',
            'notes' => $data['notes'] ?? null,
        ]);
    }

    /**
     * Emite Termo de Responsabilidade com reserva atomica de ferramentas.
     */
    public function issueTerm(array $data): ResponsibilityTerm
    {
        $toolIds = $data['tool_ids'] ?? [];
        if (empty($toolIds)) {
            throw new InvalidArgumentException('Ao menos uma ferramenta deve ser selecionada para o termo.');
        }

        return DB::transaction(function () use ($data, $toolIds) {
            $nextSeq = ResponsibilityTerm::count() + 1;
            $termNumber = sprintf('TER-%05d', $nextSeq);

            // 1. Validar e travar ferramentas com lock pessimista
            $toolsToLock = [];
            foreach ($toolIds as $toolId) {
                /** @var Tool $tool */
                $tool = Tool::where('id', $toolId)->lockForUpdate()->firstOrFail();

                if ($tool->status !== 'available') {
                    throw new InvalidArgumentException("Ferramenta indisponível: {$tool->patrimony_code} está {$tool->status}");
                }

                $toolsToLock[] = $tool;
            }

            // 2. Criar Termo de Responsabilidade
            $term = ResponsibilityTerm::create([
                'term_number' => $termNumber,
                'issuer_id' => auth()->id() ?? $data['issuer_id'] ?? null,
                'requester_id' => $data['requester_id'] ?? null,
                'requester_name' => $data['requester_name'],
                'requester_document' => $data['requester_document'] ?? null,
                'destination_type' => $data['destination_type'] ?? 'internal',
                'project_id' => $data['project_id'] ?? null,
                'destination_notes' => $data['destination_notes'] ?? null,
                'issued_at' => now(),
                'expected_return_at' => $data['expected_return_at'] ?? null,
                'status' => 'active',
                'notes' => $data['notes'] ?? null,
            ]);

            // 3. Atualizar status das ferramentas e registrar itens do termo
            foreach ($toolsToLock as $tool) {
                $tool->status = 'in_field';
                $tool->current_responsibility_term_id = $term->id;
                $tool->save();

                ResponsibilityTermItem::create([
                    'responsibility_term_id' => $term->id,
                    'tool_id' => $tool->id,
                    'status' => 'in_field',
                ]);
            }

            return $term;
        });
    }

    /**
     * Realiza a baixa digital de devolucao de um item do termo com triagem de avarias.
     */
    public function returnTermItem(int $termId, int $toolId, array $data): ResponsibilityTermItem
    {
        return DB::transaction(function () use ($termId, $toolId, $data) {
            /** @var ResponsibilityTermItem $item */
            $item = ResponsibilityTermItem::where('responsibility_term_id', $termId)
                ->where('tool_id', $toolId)
                ->firstOrFail();

            $status = $data['status'] ?? 'returned_intact';
            $damageNotes = $data['damage_notes'] ?? null;

            $item->status = $status;
            $item->damage_notes = $damageNotes;
            $item->returned_at = now();
            $item->save();

            /** @var Tool $tool */
            $tool = Tool::where('id', $toolId)->lockForUpdate()->firstOrFail();

            if ($status === 'returned_intact') {
                $tool->status = 'available';
                $tool->current_responsibility_term_id = null;
            } else {
                $tool->status = 'maintenance';
                $tool->current_responsibility_term_id = null;
                if (! empty($damageNotes)) {
                    $tool->notes = trim(($tool->notes ? $tool->notes."\n" : '').'Avaria: '.$damageNotes);
                }
            }
            $tool->save();

            // Atualiza status do termo principal
            $pendingCount = ResponsibilityTermItem::where('responsibility_term_id', $termId)
                ->where('status', 'in_field')
                ->count();

            $term = ResponsibilityTerm::findOrFail($termId);
            $term->status = $pendingCount === 0 ? 'returned' : 'partial';
            $term->save();

            return $item;
        });
    }

    /**
     * Consulta lista e historico de termos de responsabilidade com filtros.
     */
    public function listTerms(array $filters = []): Collection
    {
        $query = ResponsibilityTerm::with(['items.tool', 'issuer', 'requester', 'project'])->latest();

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['destination_type'])) {
            $query->where('destination_type', $filters['destination_type']);
        }

        if (! empty($filters['project_id'])) {
            $query->where('project_id', $filters['project_id']);
        }

        return $query->get();
    }
}
