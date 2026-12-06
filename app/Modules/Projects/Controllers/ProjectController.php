<?php

namespace App\Modules\Projects\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Models\ProjectActivity;
use App\Modules\Projects\Models\ProjectAttachment;
use App\Modules\Projects\Models\ProjectAuditLog;
use App\Modules\Projects\Models\ProjectModuleSetting;
use App\Modules\Projects\Policies\ProjectSecurityScope;
use App\Modules\Projects\Services\ProjectStatusTransitionService;
use App\Support\CloudflareR2StorageService;
use App\Support\RichTextSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProjectController extends Controller
{
    /**
     * @var list<string>
     */
    protected const PROJECT_RELATIONS = [
        'responsibleEngineer',
        'attachments.uploader',
        'auditLogs.user',
        'activities.user',
    ];

    public function __construct(
        protected ProjectSecurityScope $securityScope,
        protected ProjectStatusTransitionService $transitionService,
        protected CloudflareR2StorageService $r2Storage
    ) {}

    /**
     * Página principal do módulo Usinas & Projetos com dados reais do banco.
     */
    public function page(Request $request): Response
    {
        $projects = Project::query()
            ->with(self::PROJECT_RELATIONS)
            ->latest()
            ->get()
            ->map(fn (Project $project): array => $this->serializeProject($project))
            ->values();

        return Inertia::render('Projects/ProjectDataGrid', [
            'projects' => $projects,
            'projectSettings' => ProjectModuleSetting::current()->toFrontendArray(),
            'currentUserId' => $request->user()?->id,
            'currentUserRole' => $request->user()?->role ?? 'admin',
        ]);
    }

    /**
     * Retorna as configurações personalizáveis do módulo Usinas & Projetos.
     */
    public function getSettings(): JsonResponse
    {
        return response()->json([
            'settings' => ProjectModuleSetting::current()->toFrontendArray(),
        ]);
    }

    /**
     * Atualiza as configurações do módulo Usinas & Projetos (Kanban, marcos padrão, listas e exibição do card).
     */
    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'kanban_columns' => ['required', 'array', 'min:1', 'max:12'],
            'kanban_columns.*.id' => ['nullable', 'string', 'max:60'],
            'kanban_columns.*.title' => ['required', 'string', 'max:60'],
            'kanban_columns.*.subtitle' => ['nullable', 'string', 'max:120'],
            'kanban_columns.*.color' => ['required', 'string', Rule::in(ProjectModuleSetting::ALLOWED_COLORS)],
            'kanban_columns.*.progress_percentage' => ['nullable', 'integer', 'min:0', 'max:100'],
            'default_checklist' => ['present', 'array', 'max:50'],
            'default_checklist.*.id' => ['nullable', 'integer', 'min:1'],
            'default_checklist.*.title' => ['required', 'string', 'max:255'],
            'default_checklist.*.stage' => ['nullable', 'string', 'max:60'],
            'homologation_stages' => ['required', 'array', 'min:1', 'max:30'],
            'homologation_stages.*' => ['required', 'string', 'max:100'],
            'distributors' => ['present', 'array', 'max:60'],
            'distributors.*' => ['required', 'string', 'max:120'],
            'field_teams' => ['present', 'array', 'max:60'],
            'field_teams.*' => ['required', 'string', 'max:120'],
            'installation_types' => ['required', 'array', 'min:1', 'max:30'],
            'installation_types.*' => ['required', 'string', 'max:100'],
            'attachment_categories' => ['required', 'array', 'min:1', 'max:30'],
            'attachment_categories.*' => ['required', 'string', 'max:80'],
            'card_display' => ['required', 'array'],
            'card_display.show_uc' => ['required', 'boolean'],
            'card_display.show_engineer' => ['required', 'boolean'],
            'card_display.show_location' => ['required', 'boolean'],
            'card_display.show_progress' => ['required', 'boolean'],
            'card_display.show_distributor' => ['required', 'boolean'],
            'card_display.show_field_team' => ['required', 'boolean'],
            'column_renames' => ['nullable', 'array'],
            'column_renames.*' => ['string', 'max:60'],
            'column_reassignments' => ['nullable', 'array'],
            'column_reassignments.*' => ['string', 'max:60'],
        ]);

        $normalizedColumns = [];
        $seenTitles = [];
        foreach ($validated['kanban_columns'] as $col) {
            $title = trim((string) $col['title']);
            $key = mb_strtolower($title);
            if ($title === '' || isset($seenTitles[$key])) {
                abort(422, 'Cada coluna do Kanban deve ter um nome único e não vazio.');
            }
            $seenTitles[$key] = true;
            $normalizedColumns[] = [
                'id' => $title,
                'title' => $title,
                'subtitle' => trim((string) ($col['subtitle'] ?? '')),
                'color' => (string) $col['color'],
                'progress_percentage' => isset($col['progress_percentage'])
                    ? max(0, min(100, (int) $col['progress_percentage']))
                    : 50,
            ];
        }

        $validColumnTitles = array_column($normalizedColumns, 'title');

        $normalizedChecklist = [];
        $milestoneIndex = 1;
        foreach ($validated['default_checklist'] as $item) {
            $title = trim((string) $item['title']);
            if ($title === '') {
                continue;
            }
            $stage = trim((string) ($item['stage'] ?? 'Geral'));
            $normalizedChecklist[] = [
                'id' => $milestoneIndex++,
                'title' => $title,
                'stage' => $stage !== '' ? $stage : 'Geral',
            ];
        }

        $cleanList = static function (array $entries): array {
            $result = [];
            $seen = [];
            foreach ($entries as $entry) {
                $trimmed = trim((string) $entry);
                $lower = mb_strtolower($trimmed);
                if ($trimmed === '' || isset($seen[$lower])) {
                    continue;
                }
                $seen[$lower] = true;
                $result[] = $trimmed;
            }

            return $result;
        };

        $settings = DB::transaction(function () use (
            $request,
            $validated,
            $normalizedColumns,
            $validColumnTitles,
            $normalizedChecklist,
            $cleanList
        ): ProjectModuleSetting {
            $renames = is_array($validated['column_renames'] ?? null) ? $validated['column_renames'] : [];
            foreach ($renames as $oldTitle => $newTitle) {
                $old = trim((string) $oldTitle);
                $new = trim((string) $newTitle);
                if ($old !== '' && $new !== '' && $old !== $new && in_array($new, $validColumnTitles, true)) {
                    Project::where('status', $old)->update(['status' => $new]);
                }
            }

            $reassignments = is_array($validated['column_reassignments'] ?? null) ? $validated['column_reassignments'] : [];
            foreach ($reassignments as $deletedTitle => $targetTitle) {
                $deleted = trim((string) $deletedTitle);
                $target = trim((string) $targetTitle);
                if ($deleted !== '' && $target !== '' && in_array($target, $validColumnTitles, true)) {
                    Project::where('status', $deleted)->update(['status' => $target]);
                }
            }

            $record = ProjectModuleSetting::current();
            $record->fill([
                'kanban_columns' => $normalizedColumns,
                'default_checklist' => $normalizedChecklist,
                'homologation_stages' => $cleanList($validated['homologation_stages']),
                'distributors' => $cleanList($validated['distributors']),
                'field_teams' => $cleanList($validated['field_teams']),
                'installation_types' => $cleanList($validated['installation_types']),
                'attachment_categories' => $cleanList($validated['attachment_categories']),
                'card_display' => [
                    'show_uc' => (bool) $validated['card_display']['show_uc'],
                    'show_engineer' => (bool) $validated['card_display']['show_engineer'],
                    'show_location' => (bool) $validated['card_display']['show_location'],
                    'show_progress' => (bool) $validated['card_display']['show_progress'],
                    'show_distributor' => (bool) $validated['card_display']['show_distributor'],
                    'show_field_team' => (bool) $validated['card_display']['show_field_team'],
                ],
                'updated_by' => $request->user()?->id,
            ]);
            $record->save();

            return $record;
        });

        $projects = Project::query()
            ->with(self::PROJECT_RELATIONS)
            ->latest()
            ->get()
            ->map(fn (Project $project): array => $this->serializeProject($project))
            ->values();

        return response()->json([
            'message' => 'Configurações de Usinas & Projetos salvas com sucesso.',
            'settings' => $settings->toFrontendArray(),
            'projects' => $projects,
        ]);
    }

    /**
     * Listagem de usinas filtradas pelo escopo do usuario.
     */
    public function index(Request $request): Response|JsonResponse
    {
        $user = $request->user();
        $query = Project::with([...self::PROJECT_RELATIONS, 'approvedProposal'])->latest();

        $allProjects = $query->get()->all();
        $visibleProjects = $user
            ? $this->securityScope->filterForUser($user, $allProjects)
            : $allProjects;

        if ($request->wantsJson()) {
            return response()->json(
                array_map(fn (Project $project): array => $this->serializeProject($project), $visibleProjects)
            );
        }

        return Inertia::render('Projects/Index', [
            'projects' => $visibleProjects,
        ]);
    }

    /**
     * Criação de nova usina/projeto com registro inicial no histórico.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:60', 'unique:projects,code'],
            'client_name' => ['required', 'string', 'max:255'],
            'consumer_unit_code' => ['nullable', 'string', 'max:100'],
            'responsible_engineer_name' => ['nullable', 'string', 'max:255'],
            'power_kwp' => ['nullable', 'numeric', 'min:0'],
            'status' => ['nullable', 'string', 'max:60'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:120'],
            'state' => ['nullable', 'string', 'max:10'],
            'distributor' => ['nullable', 'string', 'max:120'],
            'installation_type' => ['nullable', 'string', 'max:100'],
            'inverter_spec' => ['nullable', 'string', 'max:255'],
            'module_spec' => ['nullable', 'string', 'max:255'],
            'homologation_protocol' => ['nullable', 'string', 'max:120'],
            'homologation_stage' => ['nullable', 'string', 'max:120'],
            'field_team' => ['nullable', 'string', 'max:120'],
            'scheduled_start' => ['nullable', 'date'],
            'expected_delivery' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
            'checklist' => ['nullable', 'array'],
        ]);

        $code = $validated['code'] ?? null;
        if (! filled($code)) {
            $nextNumber = ((int) Project::max('id')) + 1;
            $code = sprintf('USI-%04d', $nextNumber);
            while (Project::where('code', $code)->exists()) {
                $nextNumber++;
                $code = sprintf('USI-%04d', $nextNumber);
            }
        }

        $typedEngineer = isset($validated['responsible_engineer_name'])
            ? trim((string) $validated['responsible_engineer_name'])
            : '';

        $moduleSettings = ProjectModuleSetting::current();
        $frontendSettings = $moduleSettings->toFrontendArray();
        $defaultStatus = (string) ($frontendSettings['kanban_columns'][0]['title'] ?? 'Engenharia');
        $defaultHomologationStage = (string) ($frontendSettings['homologation_stages'][0] ?? 'Não Iniciada');

        $initialChecklist = array_key_exists('checklist', $validated) && is_array($validated['checklist'])
            ? $validated['checklist']
            : $moduleSettings->buildInitialChecklist();

        $project = Project::create([
            'code' => $code,
            'client_name' => $validated['client_name'],
            'consumer_unit_code' => $validated['consumer_unit_code'] ?? null,
            'responsible_engineer_id' => $request->user()?->id,
            'responsible_engineer_name' => $typedEngineer !== '' ? $typedEngineer : null,
            'power_kwp' => (float) ($validated['power_kwp'] ?? 0),
            'status' => $validated['status'] ?? $defaultStatus,
            'address' => $validated['address'] ?? null,
            'city' => $validated['city'] ?? null,
            'state' => isset($validated['state']) ? strtoupper($validated['state']) : 'MG',
            'distributor' => $validated['distributor'] ?? null,
            'installation_type' => $validated['installation_type'] ?? null,
            'inverter_spec' => $validated['inverter_spec'] ?? null,
            'module_spec' => $validated['module_spec'] ?? null,
            'homologation_protocol' => $validated['homologation_protocol'] ?? null,
            'homologation_stage' => $validated['homologation_stage'] ?? $defaultHomologationStage,
            'field_team' => $validated['field_team'] ?? null,
            'scheduled_start' => $validated['scheduled_start'] ?? null,
            'expected_delivery' => $validated['expected_delivery'] ?? null,
            'notes' => RichTextSanitizer::sanitize($validated['notes'] ?? null),
            'checklist' => $initialChecklist,
        ]);

        $engineerSuffix = $typedEngineer !== ''
            ? " (Eng. responsável: {$typedEngineer})."
            : '.';

        ProjectActivity::create([
            'project_id' => $project->id,
            'user_id' => $request->user()?->id,
            'type' => 'system',
            'description' => "Usina {$project->code} cadastrada na etapa {$project->status}{$engineerSuffix}",
        ]);

        return response()->json([
            'message' => 'Usina cadastrada com sucesso.',
            'project' => $this->serializeProject($project->fresh(self::PROJECT_RELATIONS)),
        ], 201);
    }

    /**
     * Atualização de dados técnicos, cronograma, checklist ou notas da usina com registro automático no histórico.
     */
    public function update(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['sometimes', 'string', 'max:60', 'unique:projects,code,'.$project->id],
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'consumer_unit_code' => ['sometimes', 'nullable', 'string', 'max:100'],
            'responsible_engineer_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'power_kwp' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'status' => ['sometimes', 'string', 'max:60'],
            'address' => ['sometimes', 'nullable', 'string', 'max:255'],
            'city' => ['sometimes', 'nullable', 'string', 'max:120'],
            'state' => ['sometimes', 'nullable', 'string', 'max:10'],
            'distributor' => ['sometimes', 'nullable', 'string', 'max:120'],
            'installation_type' => ['sometimes', 'nullable', 'string', 'max:100'],
            'inverter_spec' => ['sometimes', 'nullable', 'string', 'max:255'],
            'module_spec' => ['sometimes', 'nullable', 'string', 'max:255'],
            'homologation_protocol' => ['sometimes', 'nullable', 'string', 'max:120'],
            'homologation_stage' => ['sometimes', 'nullable', 'string', 'max:120'],
            'field_team' => ['sometimes', 'nullable', 'string', 'max:120'],
            'scheduled_start' => ['sometimes', 'nullable', 'date'],
            'expected_delivery' => ['sometimes', 'nullable', 'date'],
            'notes' => ['sometimes', 'nullable', 'string'],
            'checklist' => ['sometimes', 'nullable', 'array'],
            'is_archived' => ['sometimes', 'boolean'],
        ]);

        if (isset($validated['state']) && is_string($validated['state'])) {
            $validated['state'] = strtoupper(trim($validated['state']));
        }

        if (array_key_exists('responsible_engineer_name', $validated)) {
            $trimmedEngineer = trim((string) ($validated['responsible_engineer_name'] ?? ''));
            $validated['responsible_engineer_name'] = $trimmedEngineer !== '' ? $trimmedEngineer : null;
        }

        if (array_key_exists('notes', $validated)) {
            $validated['notes'] = RichTextSanitizer::sanitize(
                is_string($validated['notes']) ? $validated['notes'] : null
            );
        }

        $project->loadMissing('responsibleEngineer');
        $originalEngineerName = filled($project->responsible_engineer_name)
            ? (string) $project->responsible_engineer_name
            : (string) ($project->responsibleEngineer?->name ?? '');

        $original = [
            'code' => (string) ($project->code ?? ''),
            'client_name' => (string) ($project->client_name ?? ''),
            'consumer_unit_code' => (string) ($project->consumer_unit_code ?? ''),
            'responsible_engineer_name' => $originalEngineerName,
            'power_kwp' => (float) $project->power_kwp,
            'status' => (string) ($project->status ?? ''),
            'address' => (string) ($project->address ?? ''),
            'city' => (string) ($project->city ?? ''),
            'state' => (string) ($project->state ?? ''),
            'distributor' => (string) ($project->distributor ?? ''),
            'installation_type' => (string) ($project->installation_type ?? ''),
            'inverter_spec' => (string) ($project->inverter_spec ?? ''),
            'module_spec' => (string) ($project->module_spec ?? ''),
            'homologation_protocol' => (string) ($project->homologation_protocol ?? ''),
            'homologation_stage' => (string) ($project->homologation_stage ?? ''),
            'field_team' => (string) ($project->field_team ?? ''),
            'scheduled_start' => $project->scheduled_start?->format('Y-m-d') ?? '',
            'expected_delivery' => $project->expected_delivery?->format('Y-m-d') ?? '',
            'notes' => (string) ($project->notes ?? ''),
            'checklist' => is_array($project->checklist) ? $project->checklist : [],
        ];

        $previousStatus = $project->status;
        $project->update($validated);
        $project->refresh();

        if (isset($validated['status']) && $validated['status'] !== $previousStatus) {
            ProjectAuditLog::create([
                'project_id' => $project->id,
                'user_id' => $request->user()?->id,
                'previous_status' => $previousStatus,
                'new_status' => $validated['status'],
                'notes' => 'Status atualizado no painel de Usinas & Projetos.',
            ]);
        }

        $this->recordUpdateActivities($project, $original, $validated, $request->user()?->id);

        return response()->json([
            'message' => 'Usina atualizada com sucesso.',
            'project' => $this->serializeProject($project->fresh(self::PROJECT_RELATIONS)),
        ]);
    }

    /**
     * Exibicao de detalhes de uma usina.
     */
    public function show(Request $request, Project $project): Response|JsonResponse
    {
        $user = $request->user();

        if ($user && ! $this->securityScope->canAccess($user, $project)) {
            abort(403, 'Acesso não autorizado para esta usina.');
        }

        $project->load([...self::PROJECT_RELATIONS, 'approvedProposal']);

        if ($request->wantsJson()) {
            return response()->json($this->serializeProject($project));
        }

        return Inertia::render('Projects/Show', [
            'project' => $project,
        ]);
    }

    /**
     * Transicao de status macro do projeto.
     */
    public function transition(Request $request, Project $project): JsonResponse
    {
        $user = $request->user();

        if ($user && ! $this->securityScope->canAccess($user, $project)) {
            abort(403, 'Acesso não autorizado para alterar o status desta usina.');
        }

        $validated = $request->validate([
            'status' => ['required', 'string'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $previousStatus = $project->status;

        if ($user) {
            $result = $this->transitionService->transitionStatus(
                $project,
                $validated['status'],
                $user,
                $validated['notes'] ?? ''
            );
        } else {
            $project->update(['status' => $validated['status']]);
            ProjectAuditLog::create([
                'project_id' => $project->id,
                'previous_status' => $previousStatus,
                'new_status' => $validated['status'],
                'notes' => $validated['notes'] ?? '',
            ]);
            $result = [
                'project_id' => $project->id,
                'previous_status' => $previousStatus,
                'new_status' => $validated['status'],
            ];
        }

        if ($previousStatus !== $validated['status']) {
            $noteText = trim((string) ($validated['notes'] ?? ''));
            $description = "Etapa alterada de {$previousStatus} para {$validated['status']}.";
            if ($noteText !== '') {
                $description .= " Observação: {$noteText}";
            }

            ProjectActivity::create([
                'project_id' => $project->id,
                'user_id' => $request->user()?->id,
                'type' => 'stage_change',
                'description' => $description,
            ]);
        }

        return response()->json([
            ...$result,
            'project' => $this->serializeProject($project->fresh(self::PROJECT_RELATIONS)),
        ]);
    }

    /**
     * Arquiva ou desarquiva uma usina/projeto.
     */
    public function toggleArchive(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'is_archived' => ['required', 'boolean'],
        ]);

        $project->update([
            'is_archived' => (bool) $validated['is_archived'],
        ]);

        ProjectActivity::create([
            'project_id' => $project->id,
            'user_id' => $request->user()?->id,
            'type' => 'archive',
            'description' => $project->is_archived
                ? 'Usina arquivada e ocultada do Kanban.'
                : 'Usina desarquivada e restaurada ao Kanban.',
        ]);

        return response()->json([
            'message' => $project->is_archived ? 'Usina arquivada.' : 'Usina desarquivada.',
            'project' => $this->serializeProject($project->fresh(self::PROJECT_RELATIONS)),
        ]);
    }

    /**
     * Registra uma ocorrência ou avanço manual no histórico da usina.
     */
    public function storeActivity(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'description' => ['required', 'string', 'max:2000'],
            'type' => ['nullable', 'string', 'max:50'],
        ]);

        $activity = ProjectActivity::create([
            'project_id' => $project->id,
            'user_id' => $request->user()?->id,
            'type' => $validated['type'] ?? 'note',
            'description' => trim($validated['description']),
        ]);

        $activity->load('user');

        return response()->json([
            'message' => 'Ocorrência registrada com sucesso.',
            'activity' => $this->serializeActivity($activity),
        ], 201);
    }

    /**
     * Upload de anexo da usina para o Cloudflare R2.
     */
    public function uploadAttachment(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'max:25600'],
            'category' => ['nullable', 'string', 'max:80'],
        ]);

        $stored = $this->r2Storage->storeUploadedFile(
            $request->file('file'),
            "projects/{$project->id}/attachments"
        );

        $attachment = ProjectAttachment::create([
            'project_id' => $project->id,
            'uploaded_by' => $request->user()?->id,
            'name' => $stored['name'],
            'category' => $validated['category'] ?? 'Outro',
            'mime_type' => $stored['mime_type'],
            'size_bytes' => $stored['size_bytes'],
            'storage_disk' => $stored['disk'],
            'storage_path' => $stored['path'],
        ]);

        $activity = ProjectActivity::create([
            'project_id' => $project->id,
            'user_id' => $request->user()?->id,
            'type' => 'attachment',
            'description' => "Anexo enviado ({$attachment->name}).",
        ]);

        $attachment->load('uploader');
        $activity->load('user');

        return response()->json([
            'message' => 'Anexo da usina salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
            'activity' => $this->serializeActivity($activity),
        ], 201);
    }

    /**
     * Gera URL pré-assinada do Cloudflare R2 para upload direto de anexos grandes (> 4,5 MB).
     */
    public function presignAttachment(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'filename' => ['required', 'string', 'max:255'],
            'mime_type' => ['nullable', 'string', 'max:150'],
            'size_bytes' => ['nullable', 'integer', 'min:1', 'max:104857600'],
        ]);

        $presigned = $this->r2Storage->createPresignedUpload(
            "projects/{$project->id}/attachments",
            $validated['filename'],
            $validated['mime_type'] ?? 'application/octet-stream'
        );

        if ($presigned === null) {
            return response()->json([
                'mode' => 'direct',
            ]);
        }

        return response()->json([
            'mode' => 'presigned',
            ...$presigned,
        ]);
    }

    /**
     * Confirma e registra no banco um anexo da usina enviado diretamente ao Cloudflare R2.
     */
    public function confirmAttachment(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'storage_path' => ['required', 'string', 'max:500'],
            'storage_disk' => ['nullable', 'string', 'in:r2,local'],
            'name' => ['required', 'string', 'max:255'],
            'mime_type' => ['nullable', 'string', 'max:150'],
            'size_bytes' => ['required', 'integer', 'min:0', 'max:104857600'],
            'category' => ['nullable', 'string', 'max:80'],
        ]);

        $expectedPrefix = "projects/{$project->id}/attachments/";
        if (! str_starts_with($validated['storage_path'], $expectedPrefix) || str_contains($validated['storage_path'], '..')) {
            abort(422, 'Caminho de arquivo inválido para esta usina.');
        }

        $disk = $validated['storage_disk'] ?? 'r2';
        if (! $this->r2Storage->exists($disk, $validated['storage_path'])) {
            abort(422, 'Arquivo não encontrado no storage após o upload.');
        }

        $attachment = ProjectAttachment::create([
            'project_id' => $project->id,
            'uploaded_by' => $request->user()?->id,
            'name' => $validated['name'],
            'category' => $validated['category'] ?? 'Outro',
            'mime_type' => $validated['mime_type'] ?? 'application/octet-stream',
            'size_bytes' => (int) $validated['size_bytes'],
            'storage_disk' => $disk,
            'storage_path' => $validated['storage_path'],
        ]);

        $activity = ProjectActivity::create([
            'project_id' => $project->id,
            'user_id' => $request->user()?->id,
            'type' => 'attachment',
            'description' => "Anexo enviado ({$attachment->name}).",
        ]);

        $attachment->load('uploader');
        $activity->load('user');

        return response()->json([
            'message' => 'Anexo da usina salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
            'activity' => $this->serializeActivity($activity),
        ], 201);
    }

    /**
     * Visualização inline ou download seguro de anexo da usina.
     */
    public function downloadAttachment(
        Request $request,
        Project $project,
        ProjectAttachment $attachment
    ): StreamedResponse|RedirectResponse {
        if ((int) $attachment->project_id !== (int) $project->id) {
            abort(404);
        }

        return $this->r2Storage->streamResponse(
            $attachment->storage_disk,
            $attachment->storage_path,
            $attachment->name,
            $attachment->mime_type,
            $request->boolean('inline')
        );
    }

    /**
     * Remoção de anexo da usina no R2 e banco de dados.
     */
    public function deleteAttachment(Request $request, Project $project, ProjectAttachment $attachment): JsonResponse
    {
        if ((int) $attachment->project_id !== (int) $project->id) {
            abort(404);
        }

        $attachmentName = $attachment->name;

        $this->r2Storage->delete($attachment->storage_disk, $attachment->storage_path);
        $attachment->delete();

        $activity = ProjectActivity::create([
            'project_id' => $project->id,
            'user_id' => $request->user()?->id,
            'type' => 'attachment',
            'description' => "Anexo removido ({$attachmentName}).",
        ]);
        $activity->load('user');

        return response()->json([
            'message' => 'Anexo removido com sucesso.',
            'activity' => $this->serializeActivity($activity),
        ]);
    }

    /**
     * Registra automaticamente entradas reais no histórico quando campos do projeto mudam.
     *
     * @param  array<string, mixed>  $original
     * @param  array<string, mixed>  $validated
     */
    protected function recordUpdateActivities(
        Project $project,
        array $original,
        array $validated,
        ?int $userId
    ): void {
        if (array_key_exists('status', $validated) && (string) $original['status'] !== (string) $project->status) {
            ProjectActivity::create([
                'project_id' => $project->id,
                'user_id' => $userId,
                'type' => 'stage_change',
                'description' => "Etapa alterada de {$original['status']} para {$project->status}.",
            ]);
        }

        $changes = [];

        $cityChanged = array_key_exists('city', $validated)
            && trim((string) $original['city']) !== trim((string) ($project->city ?? ''));
        $stateChanged = array_key_exists('state', $validated)
            && trim((string) $original['state']) !== trim((string) ($project->state ?? ''));

        if ($cityChanged || $stateChanged) {
            $oldLoc = trim(implode('/', array_filter([(string) $original['city'], (string) $original['state']])));
            $newLoc = trim(implode('/', array_filter([(string) ($project->city ?? ''), (string) ($project->state ?? '')])));
            $changes[] = $oldLoc !== ''
                ? "Localização alterada de {$oldLoc} para {$newLoc}."
                : "Localização definida para {$newLoc}.";
        }

        if (array_key_exists('power_kwp', $validated) && abs((float) $original['power_kwp'] - (float) $project->power_kwp) > 0.001) {
            $oldFormatted = number_format((float) $original['power_kwp'], 1, ',', '.').' kWp';
            $newFormatted = number_format((float) $project->power_kwp, 1, ',', '.').' kWp';
            $changes[] = (float) $original['power_kwp'] > 0
                ? "Potência alterada de {$oldFormatted} para {$newFormatted}."
                : "Potência definida para {$newFormatted}.";
        }

        if (array_key_exists('responsible_engineer_name', $validated)) {
            $oldEng = trim((string) ($original['responsible_engineer_name'] ?? ''));
            $newEng = trim((string) ($project->responsible_engineer_name ?? ''));
            if ($oldEng !== $newEng) {
                if ($oldEng === '' && $newEng !== '') {
                    $changes[] = "Engenheiro responsável definido como \"{$newEng}\".";
                } elseif ($oldEng !== '' && $newEng === '') {
                    $changes[] = "Engenheiro responsável removido (era \"{$oldEng}\").";
                } else {
                    $changes[] = "Engenheiro responsável alterado de \"{$oldEng}\" para \"{$newEng}\".";
                }
            }
        }

        $textFieldLabels = [
            'client_name' => ['Nome da usina', false],
            'code' => ['Código da usina', false],
            'consumer_unit_code' => ['Unidade consumidora (UC)', true],
            'address' => ['Endereço', false],
            'distributor' => ['Distribuidora', true],
            'installation_type' => ['Tipo de instalação', false],
            'inverter_spec' => ['Inversor', false],
            'module_spec' => ['Módulos', false],
            'homologation_protocol' => ['Protocolo de homologação', false],
            'homologation_stage' => ['Etapa de homologação', true],
            'field_team' => ['Equipe de campo', true],
        ];

        foreach ($textFieldLabels as $field => [$label, $isFeminine]) {
            if (! array_key_exists($field, $validated)) {
                continue;
            }

            $oldVal = trim((string) ($original[$field] ?? ''));
            $newVal = trim((string) ($project->{$field} ?? ''));

            if ($oldVal === $newVal) {
                continue;
            }

            $definedVerb = $isFeminine ? 'definida' : 'definido';
            $removedVerb = $isFeminine ? 'removida' : 'removido';
            $changedVerb = $isFeminine ? 'alterada' : 'alterado';

            if ($oldVal === '' && $newVal !== '') {
                $changes[] = "{$label} {$definedVerb} como \"{$newVal}\".";
            } elseif ($oldVal !== '' && $newVal === '') {
                $changes[] = "{$label} {$removedVerb} (era \"{$oldVal}\").";
            } else {
                $changes[] = "{$label} {$changedVerb} de \"{$oldVal}\" para \"{$newVal}\".";
            }
        }

        $dateFieldLabels = [
            'scheduled_start' => 'Início previsto',
            'expected_delivery' => 'Entrega prevista',
        ];

        foreach ($dateFieldLabels as $field => $label) {
            if (! array_key_exists($field, $validated)) {
                continue;
            }

            $oldDate = (string) ($original[$field] ?? '');
            $newDate = $project->{$field}?->format('Y-m-d') ?? '';

            if ($oldDate === $newDate) {
                continue;
            }

            $formatDate = static fn (string $iso): string => $iso !== ''
                ? date('d/m/Y', strtotime($iso))
                : '';

            if ($oldDate === '' && $newDate !== '') {
                $changes[] = "{$label} definido para {$formatDate($newDate)}.";
            } elseif ($oldDate !== '' && $newDate === '') {
                $changes[] = "{$label} removido (era {$formatDate($oldDate)}).";
            } else {
                $changes[] = "{$label} alterado de {$formatDate($oldDate)} para {$formatDate($newDate)}.";
            }
        }

        if (array_key_exists('notes', $validated)) {
            $oldNotes = trim((string) ($original['notes'] ?? ''));
            $newNotes = trim((string) ($project->notes ?? ''));

            if ($oldNotes !== $newNotes) {
                $changes[] = $newNotes === ''
                    ? 'Notas técnicas removidas.'
                    : ($oldNotes === ''
                        ? 'Notas técnicas adicionadas.'
                        : 'Notas técnicas atualizadas.');
            }
        }

        if (array_key_exists('checklist', $validated) && is_array($project->checklist)) {
            $oldMap = [];
            foreach ($original['checklist'] as $item) {
                if (is_array($item) && isset($item['id'])) {
                    $oldMap[(string) $item['id']] = [
                        'done' => (bool) ($item['done'] ?? false),
                        'title' => trim((string) ($item['title'] ?? '')),
                    ];
                }
            }

            $newMap = [];
            $addedTitles = [];
            $removedTitles = [];
            $completedTitles = [];
            $reopenedTitles = [];

            foreach ($project->checklist as $item) {
                if (! is_array($item) || ! isset($item['id'])) {
                    continue;
                }
                $key = (string) $item['id'];
                $title = trim((string) ($item['title'] ?? "Marco #{$key}"));
                $nowDone = (bool) ($item['done'] ?? false);
                $newMap[$key] = true;

                if (! isset($oldMap[$key])) {
                    $addedTitles[] = "\"{$title}\"";

                    continue;
                }

                if ($oldMap[$key]['done'] !== $nowDone) {
                    if ($nowDone) {
                        $completedTitles[] = "\"{$title}\"";
                    } else {
                        $reopenedTitles[] = "\"{$title}\"";
                    }
                }
            }

            foreach ($oldMap as $key => $oldItem) {
                if (! isset($newMap[$key])) {
                    $removedTitle = $oldItem['title'] !== '' ? $oldItem['title'] : "Marco #{$key}";
                    $removedTitles[] = "\"{$removedTitle}\"";
                }
            }

            if ($addedTitles !== []) {
                $changes[] = 'Marco(s) adicionado(s): '.implode(', ', $addedTitles).'.';
            }

            if ($removedTitles !== []) {
                $changes[] = 'Marco(s) removido(s): '.implode(', ', $removedTitles).'.';
            }

            if ($completedTitles !== []) {
                $changes[] = 'Marco(s) concluído(s): '.implode(', ', $completedTitles).'.';
            }

            if ($reopenedTitles !== []) {
                $changes[] = 'Marco(s) reaberto(s): '.implode(', ', $reopenedTitles).'.';
            }
        }

        if ($changes !== []) {
            ProjectActivity::create([
                'project_id' => $project->id,
                'user_id' => $userId,
                'type' => 'edit',
                'description' => implode(' ', $changes),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeProject(Project $project): array
    {
        $engineerName = filled($project->responsible_engineer_name)
            ? (string) $project->responsible_engineer_name
            : ($project->responsibleEngineer?->name ?? null);

        $activities = $project->activities
            ->map(fn (ProjectActivity $activity): array => $this->serializeActivity($activity))
            ->values()
            ->all();

        if ($activities === [] && $project->auditLogs->isNotEmpty()) {
            $activities = $project->auditLogs
                ->map(fn (ProjectAuditLog $log): array => [
                    'id' => $log->id,
                    'type' => 'stage_change',
                    'description' => "Etapa alterada de {$log->previous_status} para {$log->new_status}."
                        .(filled($log->notes) ? " {$log->notes}" : ''),
                    'author' => $log->user?->name ?? 'Engenharia',
                    'created_at' => $log->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i'),
                    'created_at_iso' => $log->created_at?->toIso8601String() ?? now()->toIso8601String(),
                ])
                ->values()
                ->all();
        }

        return [
            'id' => $project->id,
            'code' => $project->code,
            'client_name' => $project->client_name,
            'consumer_unit_code' => $project->consumer_unit_code ?? '',
            'power_kwp' => (float) $project->power_kwp,
            'status' => $project->status,
            'is_archived' => (bool) $project->is_archived,
            'responsible_engineer' => $engineerName !== null ? [
                'id' => $project->responsible_engineer_id ?? 0,
                'name' => $engineerName,
            ] : null,
            'responsible_engineer_id' => $project->responsible_engineer_id,
            'responsible_engineer_name' => $engineerName ?? '',
            'city' => $project->city ?? '',
            'state' => $project->state ?? '',
            'address' => $project->address ?? '',
            'distributor' => $project->distributor ?? '',
            'installation_type' => $project->installation_type ?? '',
            'inverter_spec' => $project->inverter_spec ?? '',
            'module_spec' => $project->module_spec ?? '',
            'homologation_protocol' => $project->homologation_protocol ?? '',
            'homologation_stage' => $project->homologation_stage ?? null,
            'field_team' => $project->field_team ?? '',
            'scheduled_start' => $project->scheduled_start?->format('Y-m-d') ?? null,
            'expected_delivery' => $project->expected_delivery?->format('Y-m-d') ?? null,
            'notes' => $project->notes ?? '',
            'checklist' => is_array($project->checklist) ? $project->checklist : null,
            'attachments' => $project->attachments
                ->map(fn (ProjectAttachment $att): array => $this->serializeAttachment($att))
                ->values()
                ->all(),
            'activities' => $activities,
            'created_at' => $project->created_at?->format('Y-m-d') ?? now()->format('Y-m-d'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeActivity(ProjectActivity $activity, string $defaultAuthor = 'Engenharia'): array
    {
        return [
            'id' => $activity->id,
            'type' => $activity->type,
            'description' => $activity->description,
            'author' => $activity->user?->name ?? $defaultAuthor,
            'created_at' => $activity->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i'),
            'created_at_iso' => $activity->created_at?->toIso8601String() ?? now()->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeAttachment(ProjectAttachment $attachment): array
    {
        return [
            'id' => $attachment->id,
            'name' => $attachment->name,
            'size' => (int) $attachment->size_bytes,
            'type' => $attachment->mime_type ?? 'application/octet-stream',
            'category' => $attachment->category ?: 'Outro',
            'uploaded_at' => $attachment->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i'),
            'uploaded_by' => $attachment->uploader?->name ?? 'Engenharia',
            'storage_disk' => $attachment->storage_disk,
            'url' => "/api/projects/{$attachment->project_id}/attachments/{$attachment->id}?inline=1",
            'download_url' => "/api/projects/{$attachment->project_id}/attachments/{$attachment->id}",
        ];
    }
}
