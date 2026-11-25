<?php

namespace App\Modules\Projects\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Projects\Models\Project;
use App\Modules\Projects\Models\ProjectAttachment;
use App\Modules\Projects\Models\ProjectAuditLog;
use App\Modules\Projects\Policies\ProjectSecurityScope;
use App\Modules\Projects\Services\ProjectStatusTransitionService;
use App\Support\CloudflareR2StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProjectController extends Controller
{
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
            ->with(['responsibleEngineer', 'attachments.uploader', 'auditLogs.user'])
            ->latest()
            ->get()
            ->map(fn (Project $project): array => $this->serializeProject($project))
            ->values();

        return Inertia::render('Projects/ProjectDataGrid', [
            'projects' => $projects,
            'currentUserId' => $request->user()?->id,
            'currentUserRole' => $request->user()?->role ?? 'admin',
        ]);
    }

    /**
     * Listagem de usinas filtradas pelo escopo do usuario.
     */
    public function index(Request $request): Response|JsonResponse
    {
        $user = $request->user();
        $query = Project::with(['responsibleEngineer', 'approvedProposal', 'attachments.uploader'])->latest();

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
     * Criação de nova usina/projeto.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:60', 'unique:projects,code'],
            'client_name' => ['required', 'string', 'max:255'],
            'consumer_unit_code' => ['nullable', 'string', 'max:100'],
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

        $project = Project::create([
            'code' => $code,
            'client_name' => $validated['client_name'],
            'consumer_unit_code' => $validated['consumer_unit_code'] ?? null,
            'responsible_engineer_id' => $request->user()?->id,
            'power_kwp' => (float) ($validated['power_kwp'] ?? 0),
            'status' => $validated['status'] ?? 'Engenharia',
            'address' => $validated['address'] ?? null,
            'city' => $validated['city'] ?? null,
            'state' => isset($validated['state']) ? strtoupper($validated['state']) : 'SP',
            'distributor' => $validated['distributor'] ?? null,
            'installation_type' => $validated['installation_type'] ?? null,
            'inverter_spec' => $validated['inverter_spec'] ?? null,
            'module_spec' => $validated['module_spec'] ?? null,
            'homologation_protocol' => $validated['homologation_protocol'] ?? null,
            'homologation_stage' => $validated['homologation_stage'] ?? 'ART & Memorial',
            'field_team' => $validated['field_team'] ?? null,
            'scheduled_start' => $validated['scheduled_start'] ?? null,
            'expected_delivery' => $validated['expected_delivery'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'checklist' => $validated['checklist'] ?? null,
        ]);

        return response()->json([
            'message' => 'Usina cadastrada com sucesso.',
            'project' => $this->serializeProject($project->fresh(['responsibleEngineer', 'attachments.uploader', 'auditLogs.user'])),
        ], 201);
    }

    /**
     * Atualização de dados técnicos, cronograma, checklist ou notas da usina.
     */
    public function update(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['sometimes', 'string', 'max:60', 'unique:projects,code,'.$project->id],
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'consumer_unit_code' => ['sometimes', 'nullable', 'string', 'max:100'],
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
        ]);

        if (isset($validated['state']) && is_string($validated['state'])) {
            $validated['state'] = strtoupper($validated['state']);
        }

        $previousStatus = $project->status;
        $project->update($validated);

        if (isset($validated['status']) && $validated['status'] !== $previousStatus) {
            ProjectAuditLog::create([
                'project_id' => $project->id,
                'user_id' => $request->user()?->id,
                'previous_status' => $previousStatus,
                'new_status' => $validated['status'],
                'notes' => 'Status atualizado no painel de Usinas & Projetos.',
            ]);
        }

        return response()->json([
            'message' => 'Usina atualizada com sucesso.',
            'project' => $this->serializeProject($project->fresh(['responsibleEngineer', 'attachments.uploader', 'auditLogs.user'])),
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

        $project->load(['responsibleEngineer', 'approvedProposal', 'auditLogs.user', 'attachments.uploader']);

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

        if ($user) {
            $result = $this->transitionService->transitionStatus(
                $project,
                $validated['status'],
                $user,
                $validated['notes'] ?? ''
            );
        } else {
            $previous = $project->status;
            $project->update(['status' => $validated['status']]);
            ProjectAuditLog::create([
                'project_id' => $project->id,
                'previous_status' => $previous,
                'new_status' => $validated['status'],
                'notes' => $validated['notes'] ?? '',
            ]);
            $result = [
                'project_id' => $project->id,
                'previous_status' => $previous,
                'new_status' => $validated['status'],
            ];
        }

        return response()->json([
            ...$result,
            'project' => $this->serializeProject($project->fresh(['responsibleEngineer', 'attachments.uploader', 'auditLogs.user'])),
        ]);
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

        $attachment->load('uploader');

        return response()->json([
            'message' => 'Anexo da usina salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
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

        $attachment->load('uploader');

        return response()->json([
            'message' => 'Anexo da usina salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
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
    public function deleteAttachment(Project $project, ProjectAttachment $attachment): JsonResponse
    {
        if ((int) $attachment->project_id !== (int) $project->id) {
            abort(404);
        }

        $this->r2Storage->delete($attachment->storage_disk, $attachment->storage_path);
        $attachment->delete();

        return response()->json([
            'message' => 'Anexo removido com sucesso.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeProject(Project $project): array
    {
        return [
            'id' => $project->id,
            'code' => $project->code,
            'client_name' => $project->client_name,
            'consumer_unit_code' => $project->consumer_unit_code ?? '',
            'power_kwp' => (float) $project->power_kwp,
            'status' => $project->status,
            'responsible_engineer' => $project->responsibleEngineer ? [
                'id' => $project->responsibleEngineer->id,
                'name' => $project->responsibleEngineer->name,
            ] : null,
            'responsible_engineer_id' => $project->responsible_engineer_id,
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
            'created_at' => $project->created_at?->format('Y-m-d') ?? now()->format('Y-m-d'),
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
