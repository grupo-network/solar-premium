<?php

namespace App\Modules\Projects\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Schema;
use Throwable;

class ProjectModuleSetting extends Model
{
    protected $fillable = [
        'scope_key',
        'kanban_columns',
        'default_checklist',
        'homologation_stages',
        'distributors',
        'field_teams',
        'installation_types',
        'attachment_categories',
        'card_display',
        'updated_by',
    ];

    protected $casts = [
        'kanban_columns' => 'array',
        'default_checklist' => 'array',
        'homologation_stages' => 'array',
        'distributors' => 'array',
        'field_teams' => 'array',
        'installation_types' => 'array',
        'attachment_categories' => 'array',
        'card_display' => 'array',
    ];

    /**
     * Cores suportadas para as colunas do Kanban.
     *
     * @var list<string>
     */
    public const ALLOWED_COLORS = [
        'secondary',
        'primary',
        'emerald',
        'tertiary',
        'warning',
        'sky',
        'indigo',
        'rose',
    ];

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Configuração padrão inicial do módulo Usinas & Projetos.
     *
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'kanban_columns' => [
                [
                    'id' => 'Engenharia',
                    'title' => 'Engenharia',
                    'subtitle' => 'Projetos & Homologação',
                    'color' => 'secondary',
                    'progress_percentage' => 25,
                ],
                [
                    'id' => 'Em Obra',
                    'title' => 'Em Obra',
                    'subtitle' => 'Montagem & Canteiro',
                    'color' => 'primary',
                    'progress_percentage' => 65,
                ],
                [
                    'id' => 'Concluído',
                    'title' => 'Concluído',
                    'subtitle' => 'Operando no Grid',
                    'color' => 'emerald',
                    'progress_percentage' => 100,
                ],
                [
                    'id' => 'Pós-Venda',
                    'title' => 'Pós-Venda',
                    'subtitle' => 'O&M & Garantia',
                    'color' => 'tertiary',
                    'progress_percentage' => 100,
                ],
            ],
            'default_checklist' => [
                [
                    'id' => 1,
                    'title' => 'Vistoria técnica e levantamento fotográfico em campo',
                    'stage' => 'Engenharia',
                ],
                [
                    'id' => 2,
                    'title' => 'Projeto executivo, diagrama unifilar e emissão de ART',
                    'stage' => 'Engenharia',
                ],
                [
                    'id' => 3,
                    'title' => 'Parecer de acesso aprovado pela distribuidora',
                    'stage' => 'Homologação',
                ],
                [
                    'id' => 4,
                    'title' => 'Recebimento de módulos, inversores e estruturas no canteiro',
                    'stage' => 'Suprimentos',
                ],
                [
                    'id' => 5,
                    'title' => 'Montagem mecânica, string box, aterramento e cabeamento CA/CC',
                    'stage' => 'Obra',
                ],
                [
                    'id' => 6,
                    'title' => 'Comissionamento, testes de isolação e troca do medidor bidirecional',
                    'stage' => 'Grid',
                ],
            ],
            'homologation_stages' => [
                'Não Iniciada',
                'ART & Memorial',
                'Aguardando Parecer',
                'Parecer Aprovado',
                'Vistoria Solicitada',
                'Conectado ao Grid',
            ],
            'distributors' => [
                'CPFL Paulista',
                'CEMIG',
                'Enel SP',
                'Energisa',
                'Neoenergia Coelba',
                'Equatorial',
                'Copel',
                'Celesc',
            ],
            'field_teams' => [
                'Equipe Interna',
                'Equipe Alfa',
                'Equipe Bravo',
            ],
            'installation_types' => [
                'Telhado Metálico',
                'Telhado Cerâmico',
                'Fibrocimento',
                'Solo',
                'Carport',
            ],
            'attachment_categories' => [
                'Projeto / ART',
                'Memorial / Parecer',
                'Foto de Obra / RDO',
                'NF / Equipamento',
                'Outro',
            ],
            'card_display' => [
                'show_uc' => true,
                'show_engineer' => true,
                'show_location' => true,
                'show_progress' => true,
                'show_distributor' => false,
                'show_field_team' => false,
            ],
        ];
    }

    /**
     * Retorna o registro de configuração atual do módulo (ou instancia com padrões).
     */
    public static function current(): self
    {
        $defaults = self::defaults();

        try {
            if (! Schema::hasTable('project_module_settings')) {
                return new self(['scope_key' => 'default', ...$defaults]);
            }

            return self::firstOrCreate(
                ['scope_key' => 'default'],
                $defaults
            );
        } catch (Throwable) {
            return new self(['scope_key' => 'default', ...$defaults]);
        }
    }

    /**
     * Retorna todas as etapas válidas (colunas configuradas + compatibilidade retroativa).
     *
     * @return list<string>
     */
    public static function allowedStatuses(): array
    {
        $configured = [];

        try {
            if (Schema::hasTable('project_module_settings')) {
                $record = self::where('scope_key', 'default')->first();
                if ($record && is_array($record->kanban_columns)) {
                    foreach ($record->kanban_columns as $col) {
                        if (is_array($col) && isset($col['title']) && is_string($col['title'])) {
                            $title = trim($col['title']);
                            if ($title !== '') {
                                $configured[] = $title;
                            }
                        }
                    }
                }
            }
        } catch (Throwable) {
            // Fallback seguro para testes unitários sem banco conectado
        }

        return array_values(array_unique([...$configured, ...Project::MACRO_STATUSES]));
    }

    /**
     * Gera um checklist inicial (todos os itens desmarcados) a partir dos marcos padrão configurados.
     *
     * @return list<array{id: int, title: string, stage: string, done: bool}>
     */
    public function buildInitialChecklist(): array
    {
        $template = is_array($this->default_checklist) ? $this->default_checklist : [];
        $items = [];
        $index = 1;

        foreach ($template as $entry) {
            if (! is_array($entry)) {
                continue;
            }
            $title = trim((string) ($entry['title'] ?? ''));
            if ($title === '') {
                continue;
            }
            $stage = trim((string) ($entry['stage'] ?? 'Geral'));

            $items[] = [
                'id' => $index++,
                'title' => $title,
                'stage' => $stage !== '' ? $stage : 'Geral',
                'done' => false,
            ];
        }

        return $items;
    }

    /**
     * Serializa a configuração para o frontend com fallback seguro em cada seção.
     *
     * @return array<string, mixed>
     */
    public function toFrontendArray(): array
    {
        $defaults = self::defaults();

        $columns = is_array($this->kanban_columns) && count($this->kanban_columns) > 0
            ? $this->kanban_columns
            : $defaults['kanban_columns'];

        $cardDisplay = array_merge(
            $defaults['card_display'],
            is_array($this->card_display) ? $this->card_display : []
        );

        return [
            'kanban_columns' => array_values($columns),
            'default_checklist' => is_array($this->default_checklist)
                ? array_values($this->default_checklist)
                : $defaults['default_checklist'],
            'homologation_stages' => is_array($this->homologation_stages) && count($this->homologation_stages) > 0
                ? array_values($this->homologation_stages)
                : $defaults['homologation_stages'],
            'distributors' => is_array($this->distributors)
                ? array_values($this->distributors)
                : $defaults['distributors'],
            'field_teams' => is_array($this->field_teams)
                ? array_values($this->field_teams)
                : $defaults['field_teams'],
            'installation_types' => is_array($this->installation_types) && count($this->installation_types) > 0
                ? array_values($this->installation_types)
                : $defaults['installation_types'],
            'attachment_categories' => is_array($this->attachment_categories) && count($this->attachment_categories) > 0
                ? array_values($this->attachment_categories)
                : $defaults['attachment_categories'],
            'card_display' => [
                'show_uc' => (bool) $cardDisplay['show_uc'],
                'show_engineer' => (bool) $cardDisplay['show_engineer'],
                'show_location' => (bool) $cardDisplay['show_location'],
                'show_progress' => (bool) $cardDisplay['show_progress'],
                'show_distributor' => (bool) $cardDisplay['show_distributor'],
                'show_field_team' => (bool) $cardDisplay['show_field_team'],
            ],
        ];
    }
}
