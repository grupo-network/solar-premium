<?php

namespace App\Modules\Crm\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Crm\Models\OpportunityActivity;
use App\Modules\Crm\Models\OpportunityAttachment;
use App\Support\CloudflareR2StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CrmController extends Controller
{
    public function __construct(
        protected CloudflareR2StorageService $r2Storage
    ) {}

    /**
     * Página principal do CRM com oportunidades persistidas no banco.
     */
    public function page(): Response
    {
        $opportunities = Opportunity::query()
            ->with(['salesRep', 'attachments.uploader', 'activities.user'])
            ->latest()
            ->get()
            ->map(fn (Opportunity $opportunity): array => $this->serializeOpportunity($opportunity))
            ->values();

        return Inertia::render('Crm/Index', [
            'initialOpportunities' => $opportunities,
            'storageProvider' => $this->r2Storage->resolveDisk(),
        ]);
    }

    /**
     * Listagem JSON de oportunidades.
     */
    public function index(): JsonResponse
    {
        $opportunities = Opportunity::query()
            ->with(['salesRep', 'attachments.uploader', 'activities.user'])
            ->latest()
            ->get()
            ->map(fn (Opportunity $opportunity): array => $this->serializeOpportunity($opportunity))
            ->values();

        return response()->json($opportunities);
    }

    /**
     * Criação de nova oportunidade comercial no CRM.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'client_name' => ['required', 'string', 'max:255'],
            'contact_name' => ['required', 'string', 'max:255'],
            'contact_phone' => ['required', 'string', 'max:60'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'city' => ['required', 'string', 'max:120'],
            'state' => ['required', 'string', 'max:10'],
            'consumption_kwh' => ['nullable', 'numeric', 'min:0'],
            'estimated_kwp' => ['nullable', 'numeric', 'min:0'],
            'estimated_value' => ['nullable', 'numeric', 'min:0'],
            'stage' => ['nullable', 'string', 'in:'.implode(',', Opportunity::STAGES)],
            'lead_source' => ['nullable', 'string', 'max:60'],
            'installation_type' => ['nullable', 'string', 'max:100'],
            'consumer_unit_code' => ['nullable', 'string', 'max:100'],
            'distributor' => ['nullable', 'string', 'max:120'],
            'tariff_class' => ['nullable', 'string', 'max:120'],
            'contracted_demand' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string'],
        ]);

        $consumption = (float) ($validated['consumption_kwh'] ?? 0);
        $estimatedKwp = array_key_exists('estimated_kwp', $validated) && $validated['estimated_kwp'] !== null
            ? (float) $validated['estimated_kwp']
            : ($consumption > 0 ? round($consumption / 120, 1) : 0.0);
        $estimatedValue = array_key_exists('estimated_value', $validated) && $validated['estimated_value'] !== null
            ? (float) $validated['estimated_value']
            : ($estimatedKwp > 0 ? round($estimatedKwp * 3200, 2) : 0.0);

        $nextNumber = ((int) Opportunity::max('id')) + 1;
        $code = sprintf('CRM-%s-%03d', now()->format('Y'), $nextNumber);
        while (Opportunity::where('code', $code)->exists()) {
            $nextNumber++;
            $code = sprintf('CRM-%s-%03d', now()->format('Y'), $nextNumber);
        }

        $opportunity = Opportunity::create([
            'code' => $code,
            'title' => $validated['client_name'].($estimatedKwp > 0 ? " — {$estimatedKwp} kWp" : ''),
            'status' => 'Em Aberto',
            'client_name' => $validated['client_name'],
            'city' => $validated['city'],
            'state' => strtoupper($validated['state']),
            'consumption_kwh' => $consumption,
            'estimated_kwp' => $estimatedKwp,
            'estimated_value' => $estimatedValue,
            'stage' => $validated['stage'] ?? 'Prospecção',
            'lead_source' => $validated['lead_source'] ?? 'Inbound',
            'contact_name' => $validated['contact_name'],
            'contact_phone' => $validated['contact_phone'],
            'contact_email' => $validated['contact_email'] ?? null,
            'consumer_unit_code' => $validated['consumer_unit_code'] ?? null,
            'distributor' => $validated['distributor'] ?? null,
            'tariff_class' => $validated['tariff_class'] ?? null,
            'contracted_demand' => $validated['contracted_demand'] ?? null,
            'installation_type' => $validated['installation_type'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'is_archived' => false,
            'sales_rep_id' => $request->user()?->id,
        ]);

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'system',
            'description' => "Oportunidade {$opportunity->code} criada na etapa {$opportunity->stage}.",
        ]);

        return response()->json([
            'message' => 'Oportunidade criada com sucesso.',
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(['salesRep', 'attachments.uploader', 'activities.user'])),
        ], 201);
    }

    /**
     * Atualização parcial/completa de dados da oportunidade.
     */
    public function update(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'city' => ['sometimes', 'nullable', 'string', 'max:120'],
            'state' => ['sometimes', 'nullable', 'string', 'max:10'],
            'consumption_kwh' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'estimated_kwp' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'estimated_value' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'stage' => ['sometimes', 'string', 'in:'.implode(',', Opportunity::STAGES)],
            'lead_source' => ['sometimes', 'nullable', 'string', 'max:60'],
            'contact_name' => ['sometimes', 'nullable', 'string', 'max:255'],
            'contact_phone' => ['sometimes', 'nullable', 'string', 'max:60'],
            'contact_email' => ['sometimes', 'nullable', 'string', 'max:255'],
            'consumer_unit_code' => ['sometimes', 'nullable', 'string', 'max:100'],
            'distributor' => ['sometimes', 'nullable', 'string', 'max:120'],
            'tariff_class' => ['sometimes', 'nullable', 'string', 'max:120'],
            'contracted_demand' => ['sometimes', 'nullable', 'string', 'max:120'],
            'installation_type' => ['sometimes', 'nullable', 'string', 'max:100'],
            'notes' => ['sometimes', 'nullable', 'string'],
            'is_archived' => ['sometimes', 'boolean'],
        ]);

        if (isset($validated['state']) && is_string($validated['state'])) {
            $validated['state'] = strtoupper($validated['state']);
        }

        if (isset($validated['client_name'])) {
            $validated['title'] = $validated['client_name'];
        }

        $opportunity->update($validated);

        return response()->json([
            'message' => 'Oportunidade atualizada com sucesso.',
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(['salesRep', 'attachments.uploader', 'activities.user'])),
        ]);
    }

    /**
     * Movimentação de etapa no funil Kanban do CRM.
     */
    public function updateStage(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'stage' => ['required', 'string', 'in:'.implode(',', Opportunity::STAGES)],
        ]);

        $previousStage = $opportunity->stage;
        $opportunity->update([
            'stage' => $validated['stage'],
            'status' => $validated['stage'] === 'Contrato Assinado'
                ? 'Ganho'
                : ($validated['stage'] === 'Perdido' ? 'Perdido' : 'Em Aberto'),
        ]);

        if ($previousStage !== $validated['stage']) {
            OpportunityActivity::create([
                'opportunity_id' => $opportunity->id,
                'user_id' => $request->user()?->id,
                'type' => 'stage_change',
                'description' => "Etapa alterada de {$previousStage} para {$validated['stage']}.",
            ]);
        }

        return response()->json([
            'message' => 'Etapa atualizada com sucesso.',
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(['salesRep', 'attachments.uploader', 'activities.user'])),
        ]);
    }

    /**
     * Arquiva ou desarquiva uma oportunidade no CRM.
     */
    public function toggleArchive(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'is_archived' => ['required', 'boolean'],
        ]);

        $opportunity->update([
            'is_archived' => (bool) $validated['is_archived'],
        ]);

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'archive',
            'description' => $opportunity->is_archived
                ? 'Oportunidade arquivada e ocultada do Kanban.'
                : 'Oportunidade desarquivada e restaurada ao Kanban.',
        ]);

        return response()->json([
            'message' => $opportunity->is_archived ? 'Oportunidade arquivada.' : 'Oportunidade desarquivada.',
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(['salesRep', 'attachments.uploader', 'activities.user'])),
        ]);
    }

    /**
     * Registra uma interação / nota no histórico da oportunidade.
     */
    public function storeActivity(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'description' => ['required', 'string', 'max:2000'],
            'type' => ['nullable', 'string', 'max:50'],
        ]);

        $activity = OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => $validated['type'] ?? 'note',
            'description' => $validated['description'],
        ]);

        $activity->load('user');

        return response()->json([
            'message' => 'Apontamento registrado com sucesso.',
            'activity' => [
                'id' => $activity->id,
                'type' => $activity->type,
                'description' => $activity->description,
                'author' => $activity->user?->name ?? 'Equipe Comercial',
                'created_at' => $activity->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i'),
            ],
        ], 201);
    }

    /**
     * Upload de anexo da oportunidade para o Cloudflare R2.
     */
    public function uploadAttachment(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'max:25600'],
            'category' => ['nullable', 'string', 'max:80'],
        ]);

        $stored = $this->r2Storage->storeUploadedFile(
            $request->file('file'),
            "crm/opportunities/{$opportunity->id}"
        );

        $attachment = OpportunityAttachment::create([
            'opportunity_id' => $opportunity->id,
            'uploaded_by' => $request->user()?->id,
            'name' => $stored['name'],
            'category' => $validated['category'] ?? $this->inferCategory($stored['name'], $stored['mime_type']),
            'mime_type' => $stored['mime_type'],
            'size_bytes' => $stored['size_bytes'],
            'storage_disk' => $stored['disk'],
            'storage_path' => $stored['path'],
        ]);

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'attachment',
            'description' => "Anexo enviado ({$attachment->name}) via {$stored['disk']}.",
        ]);

        $attachment->load('uploader');

        return response()->json([
            'message' => 'Anexo salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
        ], 201);
    }

    /**
     * Gera URL pré-assinada do Cloudflare R2 para upload direto de arquivos grandes (> 4,5 MB).
     */
    public function presignAttachment(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'filename' => ['required', 'string', 'max:255'],
            'mime_type' => ['nullable', 'string', 'max:150'],
            'size_bytes' => ['nullable', 'integer', 'min:1', 'max:104857600'],
        ]);

        $presigned = $this->r2Storage->createPresignedUpload(
            "crm/opportunities/{$opportunity->id}",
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
     * Confirma e registra no banco um anexo enviado diretamente para o Cloudflare R2.
     */
    public function confirmAttachment(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'storage_path' => ['required', 'string', 'max:500'],
            'storage_disk' => ['nullable', 'string', 'in:r2,local'],
            'name' => ['required', 'string', 'max:255'],
            'mime_type' => ['nullable', 'string', 'max:150'],
            'size_bytes' => ['required', 'integer', 'min:0', 'max:104857600'],
            'category' => ['nullable', 'string', 'max:80'],
        ]);

        $expectedPrefix = "crm/opportunities/{$opportunity->id}/";
        if (! str_starts_with($validated['storage_path'], $expectedPrefix) || str_contains($validated['storage_path'], '..')) {
            abort(422, 'Caminho de arquivo inválido para esta oportunidade.');
        }

        $disk = $validated['storage_disk'] ?? 'r2';
        if (! $this->r2Storage->exists($disk, $validated['storage_path'])) {
            abort(422, 'Arquivo não encontrado no storage após o upload.');
        }

        $mimeType = $validated['mime_type'] ?? 'application/octet-stream';
        $attachment = OpportunityAttachment::create([
            'opportunity_id' => $opportunity->id,
            'uploaded_by' => $request->user()?->id,
            'name' => $validated['name'],
            'category' => $validated['category'] ?? $this->inferCategory($validated['name'], $mimeType),
            'mime_type' => $mimeType,
            'size_bytes' => (int) $validated['size_bytes'],
            'storage_disk' => $disk,
            'storage_path' => $validated['storage_path'],
        ]);

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'attachment',
            'description' => "Anexo enviado ({$attachment->name}) via {$disk}.",
        ]);

        $attachment->load('uploader');

        return response()->json([
            'message' => 'Anexo salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
        ], 201);
    }

    /**
     * Visualização inline ou download seguro de anexo da oportunidade.
     */
    public function downloadAttachment(
        Request $request,
        Opportunity $opportunity,
        OpportunityAttachment $attachment
    ): StreamedResponse|RedirectResponse {
        if ((int) $attachment->opportunity_id !== (int) $opportunity->id) {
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
     * Exclusão de anexo do Cloudflare R2 e banco de dados.
     */
    public function deleteAttachment(Opportunity $opportunity, OpportunityAttachment $attachment): JsonResponse
    {
        if ((int) $attachment->opportunity_id !== (int) $opportunity->id) {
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
    protected function serializeOpportunity(Opportunity $opportunity): array
    {
        $repName = $opportunity->salesRep?->name ?? 'Equipe Comercial';
        $initials = collect(explode(' ', trim($repName)))
            ->filter()
            ->map(fn (string $part): string => mb_strtoupper(mb_substr($part, 0, 1)))
            ->take(2)
            ->implode('') ?: 'EC';

        return [
            'id' => $opportunity->id,
            'code' => $opportunity->code ?? sprintf('CRM-%s-%03d', now()->format('Y'), $opportunity->id),
            'client_name' => $opportunity->client_name ?: $opportunity->title,
            'city' => $opportunity->city ?? '',
            'state' => $opportunity->state ?? '',
            'consumption_kwh' => (float) $opportunity->consumption_kwh,
            'estimated_kwp' => (float) $opportunity->estimated_kwp,
            'estimated_value' => (float) $opportunity->estimated_value,
            'stage' => $opportunity->stage ?: 'Prospecção',
            'lead_source' => $opportunity->lead_source ?: 'Inbound',
            'contact_name' => $opportunity->contact_name ?? '',
            'contact_phone' => $opportunity->contact_phone ?? '',
            'contact_email' => $opportunity->contact_email ?? '',
            'consumer_unit_code' => $opportunity->consumer_unit_code ?? '',
            'distributor' => $opportunity->distributor ?? '',
            'tariff_class' => $opportunity->tariff_class ?? '',
            'contracted_demand' => $opportunity->contracted_demand ?? '',
            'installation_type' => $opportunity->installation_type ?? '',
            'notes' => $opportunity->notes ?? '',
            'is_archived' => (bool) $opportunity->is_archived,
            'attachments' => $opportunity->attachments
                ->map(fn (OpportunityAttachment $att): array => $this->serializeAttachment($att))
                ->values()
                ->all(),
            'activities' => $opportunity->activities
                ->map(fn (OpportunityActivity $act): array => [
                    'id' => $act->id,
                    'type' => $act->type,
                    'description' => $act->description,
                    'author' => $act->user?->name ?? 'Sistema',
                    'created_at' => $act->created_at?->format('d/m/Y H:i') ?? '',
                ])
                ->values()
                ->all(),
            'sales_rep' => [
                'id' => $opportunity->salesRep?->id ?? 0,
                'name' => $repName,
                'initials' => $initials,
            ],
            'created_at' => $opportunity->created_at?->format('Y-m-d') ?? now()->format('Y-m-d'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeAttachment(OpportunityAttachment $attachment): array
    {
        return [
            'id' => $attachment->id,
            'name' => $attachment->name,
            'size' => (int) $attachment->size_bytes,
            'type' => $attachment->mime_type ?? 'application/octet-stream',
            'category' => $attachment->category ?: 'Outro',
            'uploaded_at' => $attachment->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i'),
            'uploaded_by' => $attachment->uploader?->name ?? 'Equipe Comercial',
            'storage_disk' => $attachment->storage_disk,
            'url' => "/api/crm/opportunities/{$attachment->opportunity_id}/attachments/{$attachment->id}?inline=1",
            'download_url' => "/api/crm/opportunities/{$attachment->opportunity_id}/attachments/{$attachment->id}",
        ];
    }

    protected function inferCategory(string $fileName, string $mimeType): string
    {
        $lower = mb_strtolower($fileName);

        if (str_contains($lower, 'conta') || str_contains($lower, 'fatura') || str_contains($lower, 'luz') || str_contains($lower, 'uc')) {
            return 'Conta de Luz';
        }

        if (str_starts_with($mimeType, 'image/')) {
            return 'Foto / Vistoria';
        }

        if ($mimeType === 'application/pdf' || preg_match('/\.(pdf|doc|docx|xls|xlsx|csv|txt|odt|ods)$/i', $lower)) {
            return 'Documento / PDF';
        }

        return 'Outro';
    }
}
