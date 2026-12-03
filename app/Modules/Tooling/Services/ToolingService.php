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
     * Cadastra nova ferramenta com ID numérico único gerado pelo sistema.
     *
     * @param  array<string, mixed>  $data
     */
    public function createTool(array $data): Tool
    {
        return Tool::create([
            'name' => $data['name'],
            'category' => $data['category'],
            'serial_number' => $data['serial_number'] ?? null,
            'status' => $data['status'] ?? 'available',
            'notes' => $data['notes'] ?? null,
            'thumbnail_disk' => $data['thumbnail_disk'] ?? null,
            'thumbnail_path' => $data['thumbnail_path'] ?? null,
            'thumbnail_source_url' => $data['thumbnail_source_url'] ?? null,
        ]);
    }

    /**
     * Emite Termo de Responsabilidade com reserva atomica de ferramentas.
     *
     * @param  array<string, mixed>  $data
     */
    public function issueTerm(array $data): ResponsibilityTerm
    {
        $toolIds = $data['tool_ids'] ?? [];
        if (empty($toolIds) || ! is_array($toolIds)) {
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
                    throw new InvalidArgumentException("Ferramenta indisponível: #{$tool->id} ({$tool->name}) está {$tool->status}");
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
                $tool->currentTerm()->associate($term);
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
     *
     * @param  array<string, mixed>  $data
     */
    public function returnTermItem(int $termId, int $toolId, array $data): ResponsibilityTermItem
    {
        return DB::transaction(function () use ($termId, $toolId, $data) {
            /** @var ResponsibilityTermItem $item */
            $item = ResponsibilityTermItem::where('responsibility_term_id', $termId)
                ->where('tool_id', $toolId)
                ->firstOrFail();

            $status = (string) ($data['status'] ?? 'returned_intact');
            $damageNotes = isset($data['damage_notes']) ? (string) $data['damage_notes'] : null;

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
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, ResponsibilityTerm>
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

    /**
     * Monta a timeline cronológica (mais recente primeiro) de movimentações das ferramentas
     * (retiradas via termo, devoluções íntegras e devoluções com avaria/manutenção).
     *
     * @param  array<string, mixed>  $filters
     * @return array<int, array{
     *     id: string,
     *     event_type: 'checkout'|'return_intact'|'return_damaged',
     *     occurred_at: string,
     *     tool_id: int,
     *     tool_name: string,
     *     tool_category: string,
     *     tool_serial_number: ?string,
     *     tool_thumbnail_url: ?string,
     *     term_id: int,
     *     term_number: string,
     *     requester_name: string,
     *     requester_document: ?string,
     *     issuer_name: ?string,
     *     destination_type: string,
     *     project_code: ?string,
     *     project_client_name: ?string,
     *     destination_notes: ?string,
     *     expected_return_at: ?string,
     *     damage_notes: ?string
     * }>
     */
    public function listMovements(array $filters = []): array
    {
        $query = ResponsibilityTermItem::query()
            ->with(['tool', 'term.project', 'term.issuer']);

        if (! empty($filters['tool_id'])) {
            $query->where('tool_id', (int) $filters['tool_id']);
        }

        $termItems = $query->latest()->limit(200)->get();
        $events = [];

        foreach ($termItems as $termItem) {
            $tool = $termItem->tool;
            $term = $termItem->term;

            if (! ($tool instanceof Tool) || ! ($term instanceof ResponsibilityTerm)) {
                continue;
            }

            $base = [
                'tool_id' => $tool->id,
                'tool_name' => $tool->name,
                'tool_category' => $tool->category,
                'tool_serial_number' => $tool->serial_number,
                'tool_thumbnail_url' => $tool->thumbnailUrl(),
                'term_id' => $term->id,
                'term_number' => $term->term_number,
                'requester_name' => $term->requester_name,
                'requester_document' => $term->requester_document,
                'issuer_name' => $term->issuer?->name,
                'destination_type' => $term->destination_type,
                'project_code' => $term->project?->code,
                'project_client_name' => $term->project?->client_name,
                'destination_notes' => $term->destination_notes,
                'expected_return_at' => $term->expected_return_at?->toIso8601String(),
            ];

            $issuedAt = ($term->issued_at ?? $termItem->created_at)?->toIso8601String() ?? now()->toIso8601String();

            $events[] = [
                'id' => "checkout-{$termItem->id}",
                'event_type' => 'checkout',
                'occurred_at' => $issuedAt,
                'damage_notes' => null,
                ...$base,
            ];

            if ($termItem->returned_at !== null && in_array($termItem->status, ['returned_intact', 'returned_damaged'], true)) {
                $returnEventType = $termItem->status === 'returned_damaged' ? 'return_damaged' : 'return_intact';

                $events[] = [
                    'id' => "{$returnEventType}-{$termItem->id}",
                    'event_type' => $returnEventType,
                    'occurred_at' => $termItem->returned_at->toIso8601String(),
                    'damage_notes' => $termItem->damage_notes,
                    ...$base,
                ];
            }
        }

        if (! empty($filters['event_type'])) {
            $wantedType = (string) $filters['event_type'];
            $events = array_values(array_filter(
                $events,
                static fn (array $event): bool => $event['event_type'] === $wantedType
            ));
        }

        if (! empty($filters['search'])) {
            $needle = mb_strtolower(trim((string) $filters['search']));
            $events = array_values(array_filter($events, static function (array $event) use ($needle): bool {
                $haystack = mb_strtolower(implode(' ', array_filter([
                    $event['tool_name'],
                    $event['tool_category'],
                    $event['tool_serial_number'],
                    $event['term_number'],
                    $event['requester_name'],
                    $event['project_code'],
                    $event['project_client_name'],
                    $event['destination_notes'],
                    $event['damage_notes'],
                ])));

                return str_contains($haystack, $needle);
            }));
        }

        usort($events, static fn (array $a, array $b): int => strcmp($b['occurred_at'], $a['occurred_at']));

        $limit = isset($filters['limit']) ? max(1, min(200, (int) $filters['limit'])) : 100;

        return array_slice($events, 0, $limit);
    }
}
