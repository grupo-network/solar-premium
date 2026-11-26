<?php

namespace App\Modules\Crm\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Crm\Models\CommercialProposal;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Crm\Models\OpportunityActivity;
use App\Modules\Crm\Models\OpportunityAttachment;
use App\Support\CloudflareR2StorageService;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CrmController extends Controller
{
    /**
     * Relacionamentos padrão carregados para serialização de oportunidades.
     *
     * @var list<string>
     */
    protected const OPPORTUNITY_RELATIONS = [
        'salesRep',
        'attachments.uploader',
        'activities.user',
        'proposals',
    ];

    public function __construct(
        protected CloudflareR2StorageService $r2Storage
    ) {}

    /**
     * Página principal do CRM com oportunidades persistidas no banco.
     */
    public function page(): Response
    {
        $opportunities = Opportunity::query()
            ->with(self::OPPORTUNITY_RELATIONS)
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
            ->with(self::OPPORTUNITY_RELATIONS)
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
            'module_count' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'module_power_w' => ['nullable', 'integer', 'min:100', 'max:2000'],
            'inverter_count' => ['nullable', 'integer', 'min:0', 'max:10000'],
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

        $sanitizedNotes = $this->sanitizeNotesHtml($validated['notes'] ?? null);

        $opportunity = Opportunity::create([
            'code' => $code,
            'title' => $validated['client_name'].($estimatedKwp > 0 ? " — {$estimatedKwp} kWp" : ''),
            'status' => 'Em Aberto',
            'client_name' => $validated['client_name'],
            'city' => $validated['city'],
            'state' => strtoupper($validated['state']),
            'consumption_kwh' => $consumption,
            'estimated_kwp' => $estimatedKwp,
            'module_count' => $validated['module_count'] ?? null,
            'module_power_w' => $validated['module_power_w'] ?? null,
            'inverter_count' => $validated['inverter_count'] ?? null,
            'estimated_value' => $estimatedValue,
            'stage' => $validated['stage'] ?? 'Prospecção',
            'lead_source' => ($validated['lead_source'] ?? null) ?: 'Inbound',
            'contact_name' => $validated['contact_name'],
            'contact_phone' => $validated['contact_phone'],
            'contact_email' => $validated['contact_email'] ?? null,
            'consumer_unit_code' => $validated['consumer_unit_code'] ?? null,
            'distributor' => $validated['distributor'] ?? null,
            'tariff_class' => $validated['tariff_class'] ?? null,
            'contracted_demand' => $validated['contracted_demand'] ?? null,
            'installation_type' => $validated['installation_type'] ?? null,
            'notes' => $sanitizedNotes,
            'is_archived' => false,
            'sales_rep_id' => $request->user()?->id,
        ]);

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'system',
            'description' => "Oportunidade {$opportunity->code} criada na etapa {$opportunity->stage} (Origem: {$opportunity->lead_source}).",
        ]);

        return response()->json([
            'message' => 'Oportunidade criada com sucesso.',
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
        ], 201);
    }

    /**
     * Atualização parcial/completa de dados da oportunidade com registro automático no histórico.
     */
    public function update(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $request->validate([
            'client_name' => ['sometimes', 'required', 'string', 'max:255'],
            'city' => ['sometimes', 'nullable', 'string', 'max:120'],
            'state' => ['sometimes', 'nullable', 'string', 'max:10'],
            'consumption_kwh' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'estimated_kwp' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'module_count' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100000'],
            'module_power_w' => ['sometimes', 'nullable', 'integer', 'min:100', 'max:2000'],
            'inverter_count' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:10000'],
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
            $validated['state'] = strtoupper(trim($validated['state']));
        }

        if (array_key_exists('notes', $validated)) {
            $validated['notes'] = $this->sanitizeNotesHtml(is_string($validated['notes']) ? $validated['notes'] : null);
        }

        if (isset($validated['client_name'])) {
            $validated['title'] = $validated['client_name'];
        }

        if (isset($validated['stage'])) {
            $validated['status'] = $validated['stage'] === 'Contrato Assinado'
                ? 'Ganho'
                : ($validated['stage'] === 'Perdido' ? 'Perdido' : 'Em Aberto');
        }

        $original = [
            'client_name' => (string) ($opportunity->client_name ?? ''),
            'city' => (string) ($opportunity->city ?? ''),
            'state' => (string) ($opportunity->state ?? ''),
            'consumption_kwh' => (float) $opportunity->consumption_kwh,
            'estimated_kwp' => (float) $opportunity->estimated_kwp,
            'module_count' => $opportunity->module_count,
            'module_power_w' => $opportunity->module_power_w,
            'inverter_count' => $opportunity->inverter_count,
            'estimated_value' => (float) $opportunity->estimated_value,
            'stage' => (string) ($opportunity->stage ?? ''),
            'lead_source' => (string) ($opportunity->lead_source ?? ''),
            'contact_name' => (string) ($opportunity->contact_name ?? ''),
            'contact_phone' => (string) ($opportunity->contact_phone ?? ''),
            'contact_email' => (string) ($opportunity->contact_email ?? ''),
            'consumer_unit_code' => (string) ($opportunity->consumer_unit_code ?? ''),
            'distributor' => (string) ($opportunity->distributor ?? ''),
            'tariff_class' => (string) ($opportunity->tariff_class ?? ''),
            'contracted_demand' => (string) ($opportunity->contracted_demand ?? ''),
            'installation_type' => (string) ($opportunity->installation_type ?? ''),
            'notes' => (string) ($opportunity->notes ?? ''),
            'is_archived' => (bool) $opportunity->is_archived,
        ];

        $opportunity->update($validated);
        $opportunity->refresh();

        $this->recordUpdateActivities($opportunity, $original, $validated, $request->user()?->id);

        return response()->json([
            'message' => 'Oportunidade atualizada com sucesso.',
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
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
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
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
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
        ]);
    }

    /**
     * Cria uma nova proposta técnico-comercial real vinculada à oportunidade.
     */
    public function storeProposal(Request $request, Opportunity $opportunity): JsonResponse
    {
        $validated = $this->validateProposalRequest($request);

        $nextNumber = ((int) CommercialProposal::max('id')) + 1;
        $code = sprintf('PRO-%s-%03d', now()->format('Y'), $nextNumber);
        while (CommercialProposal::where('code', $code)->exists()) {
            $nextNumber++;
            $code = sprintf('PRO-%s-%03d', now()->format('Y'), $nextNumber);
        }

        $proposalData = $this->buildProposalMetadata($opportunity, $validated);

        $proposal = CommercialProposal::create([
            'opportunity_id' => $opportunity->id,
            'lead_id' => $opportunity->lead_id,
            'code' => $code,
            'option_name' => $validated['option_name'],
            'system_kwp' => (float) $validated['system_kwp'],
            'estimated_monthly_generation_kwh' => (float) $validated['estimated_monthly_generation_kwh'],
            'module_brand' => $validated['module_brand'] ?? null,
            'module_count' => (int) $validated['module_count'],
            'inverter_brand' => $validated['inverter_brand'] ?? null,
            'inverter_count' => (int) $validated['inverter_count'],
            'inverter_model' => $validated['inverter_model'] ?? null,
            'inverter_type' => $validated['inverter_type'] ?? 'string',
            'total_amount' => (float) $validated['total_amount'],
            'status' => $validated['status'] ?? 'Em Análise',
            'proposal_data' => $proposalData,
        ]);

        // Sincroniza placas/inversores na oportunidade quando ainda não estiverem definidos
        $syncUpdates = [];
        if ($opportunity->module_count === null && $proposal->module_count > 0) {
            $syncUpdates['module_count'] = $proposal->module_count;
        }
        if ($opportunity->inverter_count === null && $proposal->inverter_count > 0) {
            $syncUpdates['inverter_count'] = $proposal->inverter_count;
        }
        if ($syncUpdates !== []) {
            $opportunity->update($syncUpdates);
        }

        $totalFormatted = 'R$ '.number_format((float) $proposal->total_amount, 2, ',', '.');
        $kwpFormatted = number_format((float) $proposal->system_kwp, 2, ',', '.');

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'proposal',
            'description' => "Proposta {$proposal->code} ({$proposal->option_name}) gerada — {$kwpFormatted} kWp, {$proposal->module_count} placas, {$proposal->inverter_count} inversor(es), {$totalFormatted}.",
        ]);

        return response()->json([
            'message' => 'Proposta criada com sucesso.',
            'proposal' => $this->serializeProposal($proposal, $opportunity),
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
        ], 201);
    }

    /**
     * Atualiza uma proposta técnico-comercial existente da oportunidade.
     */
    public function updateProposal(
        Request $request,
        Opportunity $opportunity,
        CommercialProposal $proposal
    ): JsonResponse {
        if ((int) $proposal->opportunity_id !== (int) $opportunity->id) {
            abort(404);
        }

        $validated = $this->validateProposalRequest($request);
        $proposalData = $this->buildProposalMetadata($opportunity, $validated, is_array($proposal->proposal_data) ? $proposal->proposal_data : []);

        $proposal->update([
            'option_name' => $validated['option_name'],
            'system_kwp' => (float) $validated['system_kwp'],
            'estimated_monthly_generation_kwh' => (float) $validated['estimated_monthly_generation_kwh'],
            'module_brand' => $validated['module_brand'] ?? $proposal->module_brand,
            'module_count' => (int) $validated['module_count'],
            'inverter_brand' => $validated['inverter_brand'] ?? $proposal->inverter_brand,
            'inverter_count' => (int) $validated['inverter_count'],
            'inverter_model' => $validated['inverter_model'] ?? $proposal->inverter_model,
            'inverter_type' => $validated['inverter_type'] ?? $proposal->inverter_type,
            'total_amount' => (float) $validated['total_amount'],
            'status' => $validated['status'] ?? $proposal->status,
            'proposal_data' => $proposalData,
        ]);

        $totalFormatted = 'R$ '.number_format((float) $proposal->total_amount, 2, ',', '.');
        $kwpFormatted = number_format((float) $proposal->system_kwp, 2, ',', '.');

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'proposal',
            'description' => "Proposta {$proposal->code} ({$proposal->option_name}) atualizada — {$kwpFormatted} kWp, {$proposal->module_count} placas, {$proposal->inverter_count} inversor(es), {$totalFormatted}.",
        ]);

        return response()->json([
            'message' => 'Proposta atualizada com sucesso.',
            'proposal' => $this->serializeProposal($proposal->fresh(), $opportunity),
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
        ]);
    }

    /**
     * Aprova uma proposta como opção vencedora e sincroniza os valores principais na oportunidade.
     */
    public function approveProposal(
        Request $request,
        Opportunity $opportunity,
        CommercialProposal $proposal
    ): JsonResponse {
        if ((int) $proposal->opportunity_id !== (int) $opportunity->id) {
            abort(404);
        }

        CommercialProposal::query()
            ->where('opportunity_id', $opportunity->id)
            ->where('id', '!=', $proposal->id)
            ->where('status', 'Aprovada')
            ->update(['status' => 'Não Selecionada']);

        $proposal->update(['status' => 'Aprovada']);

        $meta = is_array($proposal->proposal_data) ? $proposal->proposal_data : [];
        $opportunity->update([
            'estimated_kwp' => (float) $proposal->system_kwp,
            'estimated_value' => (float) $proposal->total_amount,
            'module_count' => (int) $proposal->module_count,
            'inverter_count' => (int) $proposal->inverter_count,
            'module_power_w' => isset($meta['module_power_w']) ? (int) $meta['module_power_w'] : $opportunity->module_power_w,
        ]);

        $totalFormatted = 'R$ '.number_format((float) $proposal->total_amount, 2, ',', '.');

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'proposal',
            'description' => "Proposta {$proposal->code} ({$proposal->option_name}) marcada como Aprovada ({$totalFormatted}).",
        ]);

        return response()->json([
            'message' => 'Proposta aprovada com sucesso.',
            'proposal' => $this->serializeProposal($proposal->fresh(), $opportunity),
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
        ]);
    }

    /**
     * Remove uma proposta da oportunidade.
     */
    public function deleteProposal(
        Request $request,
        Opportunity $opportunity,
        CommercialProposal $proposal
    ): JsonResponse {
        if ((int) $proposal->opportunity_id !== (int) $opportunity->id) {
            abort(404);
        }

        $code = $proposal->code ?? "PRO-{$proposal->id}";
        $name = $proposal->option_name;
        $proposal->delete();

        OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'proposal',
            'description' => "Proposta {$code} ({$name}) removida.",
        ]);

        return response()->json([
            'message' => 'Proposta removida com sucesso.',
            'opportunity' => $this->serializeOpportunity($opportunity->fresh(self::OPPORTUNITY_RELATIONS)),
        ]);
    }

    /**
     * Renderiza o documento A4 de 7 páginas da proposta técnico-comercial pronto para impressão/PDF.
     */
    public function printProposal(
        Request $request,
        Opportunity $opportunity,
        CommercialProposal $proposal
    ): View {
        if ((int) $proposal->opportunity_id !== (int) $opportunity->id) {
            abort(404);
        }

        $proposalPayload = $this->buildProposalPrintPayload($opportunity, $proposal);

        return view('crm.proposal-print', [
            'opportunity' => $opportunity,
            'proposal' => $proposal,
            'proposalPayload' => $proposalPayload,
            'autoPrint' => $request->boolean('autoprint'),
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
            'activity' => $this->serializeActivity($activity, 'Equipe Comercial'),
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

        $activity = OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'attachment',
            'description' => "Anexo enviado ({$attachment->name}).",
        ]);

        $attachment->load('uploader');
        $activity->load('user');

        return response()->json([
            'message' => 'Anexo salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
            'activity' => $this->serializeActivity($activity),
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

        $activity = OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
            'user_id' => $request->user()?->id,
            'type' => 'attachment',
            'description' => "Anexo enviado ({$attachment->name}).",
        ]);

        $attachment->load('uploader');
        $activity->load('user');

        return response()->json([
            'message' => 'Anexo salvo com sucesso.',
            'attachment' => $this->serializeAttachment($attachment),
            'activity' => $this->serializeActivity($activity),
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
    public function deleteAttachment(Request $request, Opportunity $opportunity, OpportunityAttachment $attachment): JsonResponse
    {
        if ((int) $attachment->opportunity_id !== (int) $opportunity->id) {
            abort(404);
        }

        $attachmentName = $attachment->name;
        $this->r2Storage->delete($attachment->storage_disk, $attachment->storage_path);
        $attachment->delete();

        $activity = OpportunityActivity::create([
            'opportunity_id' => $opportunity->id,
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
     * Registra no histórico comercial todas as alterações efetivamente realizadas na oportunidade.
     *
     * @param  array<string, mixed>  $original
     * @param  array<string, mixed>  $validated
     */
    protected function recordUpdateActivities(
        Opportunity $opportunity,
        array $original,
        array $validated,
        ?int $userId
    ): void {
        if (array_key_exists('stage', $validated) && $original['stage'] !== (string) $opportunity->stage) {
            OpportunityActivity::create([
                'opportunity_id' => $opportunity->id,
                'user_id' => $userId,
                'type' => 'stage_change',
                'description' => "Etapa alterada de {$original['stage']} para {$opportunity->stage}.",
            ]);
        }

        if (array_key_exists('is_archived', $validated) && (bool) $original['is_archived'] !== (bool) $opportunity->is_archived) {
            OpportunityActivity::create([
                'opportunity_id' => $opportunity->id,
                'user_id' => $userId,
                'type' => 'archive',
                'description' => $opportunity->is_archived
                    ? 'Oportunidade arquivada e ocultada do Kanban.'
                    : 'Oportunidade desarquivada e restaurada ao Kanban.',
            ]);
        }

        $changes = [];

        $cityChanged = array_key_exists('city', $validated)
            && trim((string) $original['city']) !== trim((string) ($opportunity->city ?? ''));
        $stateChanged = array_key_exists('state', $validated)
            && trim((string) $original['state']) !== trim((string) ($opportunity->state ?? ''));

        if ($cityChanged || $stateChanged) {
            $oldLoc = trim(implode('/', array_filter([(string) $original['city'], (string) $original['state']])));
            $newLoc = trim(implode('/', array_filter([(string) ($opportunity->city ?? ''), (string) ($opportunity->state ?? '')])));
            $changes[] = $oldLoc !== ''
                ? "Localização alterada de {$oldLoc} para {$newLoc}."
                : "Localização definida para {$newLoc}.";
        }

        if (array_key_exists('estimated_value', $validated) && abs((float) $original['estimated_value'] - (float) $opportunity->estimated_value) > 0.001) {
            $oldFormatted = 'R$ '.number_format((float) $original['estimated_value'], 0, ',', '.');
            $newFormatted = 'R$ '.number_format((float) $opportunity->estimated_value, 0, ',', '.');
            $changes[] = (float) $original['estimated_value'] > 0
                ? "Valor previsto alterado de {$oldFormatted} para {$newFormatted}."
                : "Valor previsto definido para {$newFormatted}.";
        }

        if (array_key_exists('estimated_kwp', $validated) && abs((float) $original['estimated_kwp'] - (float) $opportunity->estimated_kwp) > 0.001) {
            $oldFormatted = number_format((float) $original['estimated_kwp'], 1, ',', '.').' kWp';
            $newFormatted = number_format((float) $opportunity->estimated_kwp, 1, ',', '.').' kWp';
            $changes[] = (float) $original['estimated_kwp'] > 0
                ? "Potência estimada alterada de {$oldFormatted} para {$newFormatted}."
                : "Potência estimada definida para {$newFormatted}.";
        }

        if (array_key_exists('consumption_kwh', $validated) && abs((float) $original['consumption_kwh'] - (float) $opportunity->consumption_kwh) > 0.001) {
            $oldFormatted = number_format((float) $original['consumption_kwh'], 0, ',', '.').' kWh/mês';
            $newFormatted = number_format((float) $opportunity->consumption_kwh, 0, ',', '.').' kWh/mês';
            $changes[] = (float) $original['consumption_kwh'] > 0
                ? "Consumo médio alterado de {$oldFormatted} para {$newFormatted}."
                : "Consumo médio definido para {$newFormatted}.";
        }

        if (array_key_exists('module_count', $validated) && $original['module_count'] !== $opportunity->module_count) {
            $oldCount = $original['module_count'];
            $newCount = $opportunity->module_count;
            if ($oldCount === null && $newCount !== null) {
                $changes[] = "Quantidade de placas definida para {$newCount} un.";
            } elseif ($oldCount !== null && $newCount === null) {
                $changes[] = "Quantidade de placas removida (era {$oldCount} un).";
            } elseif ($newCount !== null) {
                $changes[] = "Quantidade de placas alterada de {$oldCount} para {$newCount} un.";
            }
        }

        if (array_key_exists('module_power_w', $validated) && $original['module_power_w'] !== $opportunity->module_power_w) {
            $oldPower = $original['module_power_w'];
            $newPower = $opportunity->module_power_w;
            if ($oldPower === null && $newPower !== null) {
                $changes[] = "Potência do módulo definida para {$newPower}W.";
            } elseif ($oldPower !== null && $newPower === null) {
                $changes[] = "Potência do módulo removida (era {$oldPower}W).";
            } elseif ($newPower !== null) {
                $changes[] = "Potência do módulo alterada de {$oldPower}W para {$newPower}W.";
            }
        }

        if (array_key_exists('inverter_count', $validated) && $original['inverter_count'] !== $opportunity->inverter_count) {
            $oldInv = $original['inverter_count'];
            $newInv = $opportunity->inverter_count;
            if ($oldInv === null && $newInv !== null) {
                $changes[] = "Quantidade de inversores definida para {$newInv} un.";
            } elseif ($oldInv !== null && $newInv === null) {
                $changes[] = "Quantidade de inversores removida (era {$oldInv} un).";
            } elseif ($newInv !== null) {
                $changes[] = "Quantidade de inversores alterada de {$oldInv} para {$newInv} un.";
            }
        }

        $textFieldLabels = [
            'client_name' => ['Nome da oportunidade', false],
            'lead_source' => ['Origem do lead', true],
            'contact_name' => ['Nome do contato', false],
            'contact_phone' => ['Telefone', false],
            'contact_email' => ['E-mail', false],
            'installation_type' => ['Tipo de instalação', false],
            'distributor' => ['Distribuidora', true],
            'consumer_unit_code' => ['Código da UC', false],
            'tariff_class' => ['Classe tarifária', true],
            'contracted_demand' => ['Demanda contratada', true],
        ];

        foreach ($textFieldLabels as $field => [$label, $isFeminine]) {
            if (! array_key_exists($field, $validated)) {
                continue;
            }

            $oldVal = trim((string) ($original[$field] ?? ''));
            $newVal = trim((string) ($opportunity->{$field} ?? ''));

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

        if (array_key_exists('notes', $validated)) {
            $oldNotes = trim((string) ($original['notes'] ?? ''));
            $newNotes = trim((string) ($opportunity->notes ?? ''));

            if ($oldNotes !== $newNotes) {
                $changes[] = $newNotes === ''
                    ? 'Notas e observações internas removidas.'
                    : ($oldNotes === ''
                        ? 'Notas e observações internas adicionadas.'
                        : 'Notas e observações internas atualizadas.');
            }
        }

        if ($changes !== []) {
            OpportunityActivity::create([
                'opportunity_id' => $opportunity->id,
                'user_id' => $userId,
                'type' => 'edit',
                'description' => implode(' ', $changes),
            ]);
        }
    }

    /**
     * Sanitiza HTML de notas internas permitindo apenas formatação segura estilo editor de e-mail.
     */
    protected function sanitizeNotesHtml(?string $notes): ?string
    {
        if ($notes === null) {
            return null;
        }

        $trimmed = trim($notes);
        if ($trimmed === '') {
            return null;
        }

        // Texto puro sem tags HTML permanece intacto
        if (! str_contains($trimmed, '<') && ! str_contains($trimmed, '>')) {
            return $trimmed;
        }

        $allowedTags = [
            'p', 'br', 'div', 'strong', 'b', 'em', 'i', 'u',
            's', 'strike', 'del', 'ul', 'ol', 'li', 'blockquote',
            'h3', 'h4', 'a', 'span',
        ];
        $forbiddenWithContent = ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'form', 'input', 'button', 'textarea'];

        $previousUseErrors = libxml_use_internal_errors(true);
        $dom = new \DOMDocument('1.0', 'UTF-8');
        $wrapped = '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"></head><body>'.$trimmed.'</body></html>';
        $dom->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($previousUseErrors);

        $body = $dom->getElementsByTagName('body')->item(0);
        if (! $body instanceof \DOMElement) {
            return trim(strip_tags($trimmed)) ?: null;
        }

        $sanitizeNode = function (\DOMNode $node) use (&$sanitizeNode, $allowedTags, $forbiddenWithContent): void {
            $children = [];
            foreach ($node->childNodes as $child) {
                $children[] = $child;
            }

            foreach ($children as $child) {
                if ($child instanceof \DOMComment) {
                    $node->removeChild($child);

                    continue;
                }

                if (! $child instanceof \DOMElement) {
                    continue;
                }

                $tag = strtolower($child->tagName);

                if (in_array($tag, $forbiddenWithContent, true)) {
                    $node->removeChild($child);

                    continue;
                }

                $sanitizeNode($child);

                if (! in_array($tag, $allowedTags, true)) {
                    while ($child->firstChild !== null) {
                        $node->insertBefore($child->firstChild, $child);
                    }
                    $node->removeChild($child);

                    continue;
                }

                $attributesToRemove = [];
                foreach ($child->attributes as $attribute) {
                    $attrName = strtolower($attribute->nodeName);
                    if ($tag === 'a' && $attrName === 'href') {
                        $href = trim($attribute->nodeValue ?? '');
                        if (! preg_match('/^(https?:\/\/|mailto:)/i', $href)) {
                            $attributesToRemove[] = $attribute->nodeName;
                        }
                    } else {
                        $attributesToRemove[] = $attribute->nodeName;
                    }
                }

                foreach ($attributesToRemove as $attrName) {
                    $child->removeAttribute($attrName);
                }

                if ($tag === 'a' && $child->hasAttribute('href')) {
                    $child->setAttribute('target', '_blank');
                    $child->setAttribute('rel', 'noopener noreferrer');
                }
            }
        };

        $sanitizeNode($body);

        $output = '';
        foreach ($body->childNodes as $child) {
            $output .= $dom->saveHTML($child);
        }

        $plainText = trim(html_entity_decode(strip_tags($output), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        $plainText = trim(str_replace("\u{00A0}", '', $plainText));

        if ($plainText === '') {
            return null;
        }

        return trim($output);
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeOpportunity(Opportunity $opportunity): array
    {
        $repName = $opportunity->salesRep->name ?? 'Equipe Comercial';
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
            'module_count' => $opportunity->module_count,
            'module_power_w' => $opportunity->module_power_w,
            'inverter_count' => $opportunity->inverter_count,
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
                ->map(fn (OpportunityActivity $act): array => $this->serializeActivity($act))
                ->values()
                ->all(),
            'proposals' => $opportunity->proposals
                ->map(fn (CommercialProposal $proposal): array => $this->serializeProposal($proposal, $opportunity))
                ->values()
                ->all(),
            'sales_rep' => [
                'id' => $opportunity->salesRep->id ?? 0,
                'name' => $repName,
                'initials' => $initials,
            ],
            'created_at' => $opportunity->created_at?->format('Y-m-d') ?? now()->format('Y-m-d'),
        ];
    }

    /**
     * Valida os parâmetros técnicos e financeiros de uma proposta comercial.
     *
     * @return array<string, mixed>
     */
    protected function validateProposalRequest(Request $request): array
    {
        return $request->validate([
            'option_name' => ['required', 'string', 'max:255'],
            'client_name' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:120'],
            'state' => ['nullable', 'string', 'max:10'],
            'proposal_date' => ['nullable', 'string', 'max:20'],
            'validity_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'consumption_kwh' => ['nullable', 'numeric', 'min:0'],
            'system_kwp' => ['required', 'numeric', 'min:0.1'],
            'estimated_monthly_generation_kwh' => ['required', 'numeric', 'min:1'],
            'area_m2' => ['nullable', 'numeric', 'min:0'],
            'area_per_module_m2' => ['nullable', 'numeric', 'min:0.5', 'max:20'],
            'module_brand' => ['nullable', 'string', 'max:255'],
            'module_power_w' => ['nullable', 'integer', 'min:100', 'max:2000'],
            'module_count' => ['required', 'integer', 'min:1', 'max:100000'],
            'inverter_brand' => ['nullable', 'string', 'max:255'],
            'inverter_model' => ['nullable', 'string', 'max:255'],
            'inverter_type' => ['nullable', 'string', 'max:60'],
            'inverter_count' => ['required', 'integer', 'min:1', 'max:10000'],
            'string_box_count' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'transformer_count' => ['nullable', 'integer', 'min:0', 'max:1000'],
            'total_amount' => ['required', 'numeric', 'min:0'],
            'tariff_kwh' => ['nullable', 'numeric', 'min:0.01', 'max:50'],
            'annual_adjustment_pct' => ['nullable', 'numeric', 'min:0', 'max:50'],
            'application_horizon_months' => ['nullable', 'integer', 'min:12', 'max:600'],
            'grace_period_months' => ['nullable', 'integer', 'min:0', 'max:120'],
            'application_type' => ['nullable', 'string', 'max:100'],
            'monthly_interest_pct' => ['nullable', 'numeric', 'min:0', 'max:20'],
            'status' => ['nullable', 'string', 'in:Em Análise,Enviada,Aprovada,Não Selecionada'],
            'seasonal_factors' => ['nullable', 'array', 'size:12'],
            'seasonal_factors.*' => ['numeric', 'min:0.3', 'max:2.0'],
            'monthly_generation_kwh' => ['nullable', 'array', 'size:12'],
            'monthly_generation_kwh.*' => ['numeric', 'min:0'],
        ]);
    }

    /**
     * Monta o JSON estruturado (`proposal_data`) usado para edição e impressão da proposta A4.
     *
     * @param  array<string, mixed>  $validated
     * @param  array<string, mixed>  $existing
     * @return array<string, mixed>
     */
    protected function buildProposalMetadata(
        Opportunity $opportunity,
        array $validated,
        array $existing = []
    ): array {
        $moduleCount = (int) $validated['module_count'];
        $inverterCount = (int) $validated['inverter_count'];
        $areaPerModule = (float) ($validated['area_per_module_m2'] ?? $existing['area_per_module_m2'] ?? 2.8);
        $areaM2 = array_key_exists('area_m2', $validated) && $validated['area_m2'] !== null
            ? round((float) $validated['area_m2'], 1)
            : round($moduleCount * $areaPerModule, 1);

        $state = strtoupper(trim((string) ($validated['state'] ?? $opportunity->state ?? '')));

        return [
            'client_name' => trim((string) ($validated['client_name'] ?? $opportunity->client_name ?? $opportunity->title)),
            'city' => trim((string) ($validated['city'] ?? $opportunity->city ?? '')),
            'state' => $state,
            'proposal_date' => trim((string) ($validated['proposal_date'] ?? $existing['proposal_date'] ?? now()->format('d/m/Y'))),
            'validity_days' => (int) ($validated['validity_days'] ?? $existing['validity_days'] ?? 3),
            'consumption_kwh' => (float) ($validated['consumption_kwh'] ?? $opportunity->consumption_kwh),
            'area_m2' => $areaM2,
            'area_per_module_m2' => $areaPerModule,
            'module_power_w' => (int) ($validated['module_power_w'] ?? $existing['module_power_w'] ?? $opportunity->module_power_w ?? 550),
            'string_box_count' => array_key_exists('string_box_count', $validated) && $validated['string_box_count'] !== null
                ? (int) $validated['string_box_count']
                : $inverterCount,
            'transformer_count' => array_key_exists('transformer_count', $validated)
                ? ($validated['transformer_count'] !== null && (int) $validated['transformer_count'] > 0 ? (int) $validated['transformer_count'] : null)
                : ($existing['transformer_count'] ?? null),
            'tariff_kwh' => (float) ($validated['tariff_kwh'] ?? $existing['tariff_kwh'] ?? 1.01),
            'annual_adjustment_pct' => (float) ($validated['annual_adjustment_pct'] ?? $existing['annual_adjustment_pct'] ?? 8.0),
            'application_horizon_months' => (int) ($validated['application_horizon_months'] ?? $existing['application_horizon_months'] ?? 300),
            'grace_period_months' => (int) ($validated['grace_period_months'] ?? $existing['grace_period_months'] ?? 9),
            'application_type' => trim((string) ($validated['application_type'] ?? $existing['application_type'] ?? 'Poupança')),
            'monthly_interest_pct' => (float) ($validated['monthly_interest_pct'] ?? $existing['monthly_interest_pct'] ?? 0.40),
            'seasonal_factors' => $validated['seasonal_factors'] ?? $existing['seasonal_factors'] ?? $this->resolveRegionalSeasonalFactors($state),
            'monthly_generation_kwh' => $validated['monthly_generation_kwh'] ?? $existing['monthly_generation_kwh'] ?? null,
        ];
    }

    /**
     * Serializa uma proposta comercial para o frontend do CRM.
     *
     * @return array<string, mixed>
     */
    protected function serializeProposal(CommercialProposal $proposal, Opportunity $opportunity): array
    {
        $meta = is_array($proposal->proposal_data) ? $proposal->proposal_data : [];
        $generation = (float) ($proposal->estimated_monthly_generation_kwh ?? 0);
        $tariff = (float) ($meta['tariff_kwh'] ?? 1.01);
        $totalAmount = (float) ($proposal->total_amount ?? 0);
        $monthlySavings = round($generation * $tariff, 2);
        $paybackMonths = $monthlySavings > 0 ? (int) ceil($totalAmount / $monthlySavings) : 0;

        $moduleCount = (int) ($proposal->module_count ?? 0);
        $inverterCount = (int) ($proposal->inverter_count ?? 1);
        $areaPerModule = (float) ($meta['area_per_module_m2'] ?? 2.8);
        $areaM2 = isset($meta['area_m2']) ? (float) $meta['area_m2'] : round($moduleCount * $areaPerModule, 1);

        return [
            'id' => $proposal->id,
            'opportunity_id' => $opportunity->id,
            'code' => $proposal->code ?? sprintf('PRO-%s-%03d', now()->format('Y'), $proposal->id),
            'option_name' => $proposal->option_name,
            'client_name' => (string) ($meta['client_name'] ?? $opportunity->client_name ?: $opportunity->title),
            'city' => (string) ($meta['city'] ?? $opportunity->city ?? ''),
            'state' => (string) ($meta['state'] ?? $opportunity->state ?? ''),
            'proposal_date' => (string) ($meta['proposal_date'] ?? $proposal->created_at?->format('d/m/Y') ?? now()->format('d/m/Y')),
            'validity_days' => (int) ($meta['validity_days'] ?? 3),
            'consumption_kwh' => (float) ($meta['consumption_kwh'] ?? $opportunity->consumption_kwh),
            'system_kwp' => (float) $proposal->system_kwp,
            'estimated_monthly_generation_kwh' => $generation,
            'area_m2' => $areaM2,
            'area_per_module_m2' => $areaPerModule,
            'module_brand' => $proposal->module_brand ?? '',
            'module_power_w' => (int) ($meta['module_power_w'] ?? $opportunity->module_power_w ?? 550),
            'module_count' => $moduleCount,
            'inverter_brand' => $proposal->inverter_brand ?? '',
            'inverter_model' => $proposal->inverter_model ?? '',
            'inverter_type' => $proposal->inverter_type ?? 'string',
            'inverter_count' => $inverterCount,
            'string_box_count' => (int) ($meta['string_box_count'] ?? $inverterCount),
            'transformer_count' => isset($meta['transformer_count']) ? (int) $meta['transformer_count'] : null,
            'total_amount' => $totalAmount,
            'tariff_kwh' => $tariff,
            'annual_adjustment_pct' => (float) ($meta['annual_adjustment_pct'] ?? 8.0),
            'application_horizon_months' => (int) ($meta['application_horizon_months'] ?? 300),
            'grace_period_months' => (int) ($meta['grace_period_months'] ?? 9),
            'application_type' => (string) ($meta['application_type'] ?? 'Poupança'),
            'monthly_interest_pct' => (float) ($meta['monthly_interest_pct'] ?? 0.40),
            'monthly_savings' => $monthlySavings,
            'payback_months' => $paybackMonths,
            'status' => $proposal->status ?: 'Em Análise',
            'print_url' => "/crm/opportunities/{$opportunity->id}/proposals/{$proposal->id}/print",
            'created_at' => $proposal->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i'),
        ];
    }

    /**
     * Constrói o objeto `window.PROPOSTA_DATA` consumido pelo motor de 7 páginas A4 e seus gráficos SVG.
     *
     * @return array<string, mixed>
     */
    protected function buildProposalPrintPayload(Opportunity $opportunity, CommercialProposal $proposal): array
    {
        $meta = is_array($proposal->proposal_data) ? $proposal->proposal_data : [];
        $clientName = trim((string) ($meta['client_name'] ?? $opportunity->client_name ?: $opportunity->title));
        $city = trim((string) ($meta['city'] ?? $opportunity->city ?? ''));
        $state = strtoupper(trim((string) ($meta['state'] ?? $opportunity->state ?? '')));
        $cityDisplay = $city !== '' && $state !== '' ? "{$city} - {$state}" : ($city !== '' ? $city : $state);

        $moduleCount = max(1, (int) ($proposal->module_count ?? $opportunity->module_count ?? 1));
        $inverterCount = max(1, (int) ($proposal->inverter_count ?? $opportunity->inverter_count ?? 1));
        $areaPerModule = (float) ($meta['area_per_module_m2'] ?? 2.8);
        $areaM2 = isset($meta['area_m2']) ? (float) $meta['area_m2'] : round($moduleCount * $areaPerModule, 1);

        $seasonalFactors = is_array($meta['seasonal_factors'] ?? null) && count($meta['seasonal_factors']) === 12
            ? array_values(array_map('floatval', $meta['seasonal_factors']))
            : $this->resolveRegionalSeasonalFactors($state);

        $monthlyGeneration = is_array($meta['monthly_generation_kwh'] ?? null) && count($meta['monthly_generation_kwh']) === 12
            ? array_values(array_map('floatval', $meta['monthly_generation_kwh']))
            : null;

        return [
            'codigoProposta' => $proposal->code ?? sprintf('PRO-%s-%03d', now()->format('Y'), $proposal->id),
            'nomeOpcao' => $proposal->option_name,
            'clienteNome' => $clientName,
            'cidade' => $cityDisplay !== '' ? $cityDisplay : 'Não informada',
            'dataProposta' => (string) ($meta['proposal_date'] ?? $proposal->created_at?->format('d/m/Y') ?? now()->format('d/m/Y')),
            'validadeDias' => (int) ($meta['validity_days'] ?? 3),
            'potenciaKwp' => (float) $proposal->system_kwp,
            'geracaoMediaKwhMes' => round((float) ($proposal->estimated_monthly_generation_kwh ?? 0)),
            'consumoMedioKwhMes' => round((float) ($meta['consumption_kwh'] ?? $opportunity->consumption_kwh)),
            'areaOcupadaM2' => round($areaM2, 1),
            'areaPorModuloM2' => $areaPerModule,
            'qtdModulos' => $moduleCount,
            'potenciaModuloW' => (int) ($meta['module_power_w'] ?? $opportunity->module_power_w ?? 550),
            'marcaModulo' => $proposal->module_brand ?: null,
            'qtdInversores' => $inverterCount,
            'marcaInversor' => $proposal->inverter_brand ?: null,
            'modeloInversor' => $proposal->inverter_model ?: null,
            'qtdStringBox' => (int) ($meta['string_box_count'] ?? $inverterCount),
            'qtdTrafo' => isset($meta['transformer_count']) && (int) $meta['transformer_count'] > 0
                ? (int) $meta['transformer_count']
                : null,
            'geracaoMensalKwh' => $monthlyGeneration,
            'fatoresSazonais' => $seasonalFactors,
            'valorInvestimento' => (float) ($proposal->total_amount ?? 0),
            'tarifaKwh' => (float) ($meta['tariff_kwh'] ?? 1.01),
            'reajusteAnualPct' => (float) ($meta['annual_adjustment_pct'] ?? 8.0),
            'horizonteMesesAplicacao' => (int) ($meta['application_horizon_months'] ?? 300),
            'carenciaMeses' => (int) ($meta['grace_period_months'] ?? 9),
            'tipoAplicacao' => (string) ($meta['application_type'] ?? 'Poupança'),
            'jurosAplicacaoAmPct' => (float) ($meta['monthly_interest_pct'] ?? 0.40),
        ];
    }

    /**
     * Curva sazonal média de irradiação solar mensal (JAN..DEZ) adaptada à região/UF do projeto.
     *
     * @return list<float>
     */
    protected function resolveRegionalSeasonalFactors(?string $state): array
    {
        $uf = strtoupper(trim((string) $state));

        // Sul (RS, SC, PR): forte amplitude verão/inverno
        if (in_array($uf, ['RS', 'SC', 'PR'], true)) {
            return [1.22, 1.15, 1.04, 0.90, 0.78, 0.71, 0.76, 0.88, 0.97, 1.10, 1.22, 1.27];
        }

        // Nordeste (BA, PE, CE, RN, PB, AL, SE, PI, MA): alta constância com pico no segundo semestre
        if (in_array($uf, ['BA', 'PE', 'CE', 'RN', 'PB', 'AL', 'SE', 'PI', 'MA'], true)) {
            return [1.03, 1.00, 0.96, 0.93, 0.91, 0.90, 0.94, 1.04, 1.09, 1.10, 1.07, 1.03];
        }

        // Norte (AM, PA, TO, RO, AC, RR, AP): estação seca no 2º semestre
        if (in_array($uf, ['AM', 'PA', 'TO', 'RO', 'AC', 'RR', 'AP'], true)) {
            return [0.92, 0.90, 0.93, 0.95, 1.01, 1.06, 1.11, 1.13, 1.09, 1.03, 0.96, 0.91];
        }

        // Centro-Oeste (GO, MT, MS, DF): inverno seco com alta irradiação
        if (in_array($uf, ['GO', 'MT', 'MS', 'DF'], true)) {
            return [1.02, 1.01, 0.99, 1.00, 0.98, 0.96, 1.01, 1.07, 1.05, 1.02, 0.96, 0.93];
        }

        // Sudeste padrão (MG, SP, RJ, ES — referência do modelo Montes Claros/MG)
        return [1.06, 1.04, 0.99, 1.01, 0.98, 0.96, 1.00, 1.05, 1.01, 1.03, 0.96, 0.91];
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeActivity(OpportunityActivity $activity, string $defaultAuthor = 'Sistema'): array
    {
        return [
            'id' => $activity->id,
            'type' => $activity->type,
            'description' => $activity->description,
            'author' => $activity->user->name ?? $defaultAuthor,
            'created_at' => $activity->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i'),
            'created_at_iso' => $activity->created_at?->toIso8601String() ?? now()->toIso8601String(),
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
            'uploaded_by' => $attachment->uploader->name ?? 'Equipe Comercial',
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
