<?php

namespace App\Modules\Construction\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Construction\Models\ConstructionMilestone;
use App\Modules\Construction\Models\DailyWorkReport;
use App\Modules\Construction\Models\RdoPhoto;
use App\Modules\Construction\Services\MilestoneProgressService;
use App\Modules\Construction\Services\RdoAsyncSubmissionService;
use App\Modules\Construction\Services\RdoReviewService;
use App\Modules\Projects\Models\Project;
use App\Support\CloudflareR2StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RdoController extends Controller
{
    public function __construct(
        protected RdoAsyncSubmissionService $submissionService,
        protected RdoReviewService $reviewService,
        protected MilestoneProgressService $milestoneService,
        protected CloudflareR2StorageService $r2Storage
    ) {}

    /**
     * Página mobile-first do Diário de Obra (RDO) hidratada com projetos e marcos reais.
     */
    public function page(): Response
    {
        $projects = Project::query()
            ->with(['milestones', 'dailyWorkReports.photoRecords'])
            ->orderBy('code')
            ->get()
            ->map(function (Project $project): array {
                return [
                    'id' => $project->id,
                    'code' => $project->code,
                    'client_name' => $project->client_name,
                    'status' => $project->status,
                    'milestones' => $project->milestones
                        ->map(fn (ConstructionMilestone $m): array => [
                            'id' => $m->id,
                            'title' => $m->title,
                            'weight_percentage' => (float) $m->weight_percentage,
                            'progress_percentage' => (float) $m->progress_percentage,
                        ])
                        ->values()
                        ->all(),
                    'latest_report' => $project->dailyWorkReports->first()
                        ? $this->serializeReport($project->dailyWorkReports->first())
                        : null,
                ];
            })
            ->values();

        return Inertia::render('Construction/RdoMobileEditor', [
            'projects' => $projects,
            'storageProvider' => $this->r2Storage->resolveDisk(),
        ]);
    }

    /**
     * Lista relatorios diários e marcos da obra de um projeto.
     */
    public function index(Request $request, Project $project): Response|JsonResponse
    {
        $reports = DailyWorkReport::where('project_id', $project->id)
            ->with(['submitter', 'reviewer', 'photoRecords'])
            ->latest('report_date')
            ->get();

        $milestones = ConstructionMilestone::where('project_id', $project->id)
            ->orderBy('order_index')
            ->get();

        $totalProgress = $this->milestoneService->calculateTotalProgress($milestones->all());

        if ($request->wantsJson()) {
            return response()->json([
                'project' => $project,
                'reports' => $reports->map(fn (DailyWorkReport $report): array => $this->serializeReport($report)),
                'milestones' => $milestones,
                'total_progress' => $totalProgress,
            ]);
        }

        return Inertia::render('Construction/Index', [
            'project' => $project,
            'reports' => $reports,
            'milestones' => $milestones,
            'totalProgress' => $totalProgress,
        ]);
    }

    /**
     * Gera URL pré-assinada no Cloudflare R2 para upload direto de fotos de campo (> 4,5 MB).
     */
    public function presignPhoto(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'filename' => ['required', 'string', 'max:255'],
            'mime_type' => ['nullable', 'string', 'max:150'],
            'size_bytes' => ['nullable', 'integer', 'min:1', 'max:52428800'],
        ]);

        $presigned = $this->r2Storage->createPresignedUpload(
            "rdo/projects/{$validated['project_id']}/uploads",
            $validated['filename'],
            $validated['mime_type'] ?? 'image/jpeg'
        );

        if ($presigned === null) {
            return response()->json(['mode' => 'direct']);
        }

        return response()->json([
            'mode' => 'presigned',
            ...$presigned,
        ]);
    }

    /**
     * Submissao assincrona de RDO pelo encarregado de campo com upload de fotos no Cloudflare R2.
     */
    public function submit(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'report_date' => ['required', 'date'],
            'weather_morning' => ['required', 'string'],
            'weather_afternoon' => ['nullable', 'string'],
            'headcount' => ['required', 'integer', 'min:1'],
            'completed_services' => ['required', 'string'],
            'photos' => ['nullable', 'array'],
            'photo_files' => ['nullable', 'array'],
            'photo_files.*' => ['file', 'max:15360'],
            'photo_captions' => ['nullable', 'array'],
            'photo_captions.*' => ['nullable', 'string', 'max:255'],
            'uploaded_photos' => ['nullable', 'array'],
            'uploaded_photos.*.storage_path' => ['required', 'string', 'max:500'],
            'uploaded_photos.*.storage_disk' => ['nullable', 'string', 'in:r2,local'],
            'uploaded_photos.*.original_name' => ['required', 'string', 'max:255'],
            'uploaded_photos.*.mime_type' => ['nullable', 'string', 'max:150'],
            'uploaded_photos.*.size_kb' => ['nullable', 'integer', 'min:0'],
            'uploaded_photos.*.caption' => ['nullable', 'string', 'max:255'],
        ]);

        $report = DailyWorkReport::create([
            'project_id' => (int) $validated['project_id'],
            'submitted_by' => $user?->id,
            'report_date' => $validated['report_date'],
            'weather_morning' => $validated['weather_morning'],
            'weather_afternoon' => $validated['weather_afternoon'] ?? 'Ensolarado',
            'headcount' => (int) $validated['headcount'],
            'completed_services' => $validated['completed_services'],
            'status' => 'Submetido',
        ]);

        $expectedPrefix = "rdo/projects/{$report->project_id}/";
        foreach ($validated['uploaded_photos'] ?? [] as $preUploaded) {
            $path = (string) $preUploaded['storage_path'];
            $disk = (string) ($preUploaded['storage_disk'] ?? 'r2');

            if (! str_starts_with($path, $expectedPrefix) || str_contains($path, '..')) {
                continue;
            }

            if (! $this->r2Storage->exists($disk, $path)) {
                continue;
            }

            RdoPhoto::create([
                'daily_work_report_id' => $report->id,
                'storage_disk' => $disk,
                'photo_path' => $path,
                'original_name' => $preUploaded['original_name'],
                'mime_type' => $preUploaded['mime_type'] ?? 'image/jpeg',
                'caption' => $preUploaded['caption'] ?? $preUploaded['original_name'],
                'size_kb' => (int) ($preUploaded['size_kb'] ?? 1),
            ]);
        }

        $captions = $validated['photo_captions'] ?? [];
        $uploadedFiles = $request->file('photo_files', []);

        if (is_array($uploadedFiles)) {
            foreach ($uploadedFiles as $index => $file) {
                if (! $file) {
                    continue;
                }

                $stored = $this->r2Storage->storeUploadedFile(
                    $file,
                    "rdo/projects/{$report->project_id}/report-{$report->id}"
                );

                RdoPhoto::create([
                    'daily_work_report_id' => $report->id,
                    'storage_disk' => $stored['disk'],
                    'photo_path' => $stored['path'],
                    'original_name' => $stored['name'],
                    'mime_type' => $stored['mime_type'],
                    'caption' => $captions[$index] ?? $stored['name'],
                    'size_kb' => (int) max(1, round($stored['size_bytes'] / 1024)),
                ]);
            }
        }

        $report->load(['photoRecords', 'submitter', 'reviewer']);

        return response()->json([
            'message' => 'RDO enviado com sucesso.',
            'report' => $this->serializeReport($report),
        ], 201);
    }

    /**
     * Atualiza progresso físico de um marco de obra.
     */
    public function updateMilestone(Request $request, ConstructionMilestone $milestone): JsonResponse
    {
        $validated = $request->validate([
            'progress_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $milestone->update([
            'progress_percentage' => (float) $validated['progress_percentage'],
        ]);

        return response()->json([
            'message' => 'Marco atualizado com sucesso.',
            'milestone' => [
                'id' => $milestone->id,
                'title' => $milestone->title,
                'weight_percentage' => (float) $milestone->weight_percentage,
                'progress_percentage' => (float) $milestone->progress_percentage,
            ],
        ]);
    }

    /**
     * Streaming seguro de foto do RDO armazenada no Cloudflare R2.
     */
    public function downloadPhoto(
        Request $request,
        DailyWorkReport $report,
        RdoPhoto $photo
    ): StreamedResponse|RedirectResponse {
        if ((int) $photo->daily_work_report_id !== (int) $report->id) {
            abort(404);
        }

        return $this->r2Storage->streamResponse(
            $photo->storage_disk ?: 'r2',
            $photo->photo_path,
            $photo->original_name ?: basename($photo->photo_path),
            $photo->mime_type,
            $request->boolean('inline', true)
        );
    }

    /**
     * Parecer tecnico do engenheiro responsavel (aprovacao ou solicitacao de ajuste).
     */
    public function review(Request $request, DailyWorkReport $report): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'action' => ['required', 'in:approve,request_adjustment'],
            'notes' => ['nullable', 'string'],
        ]);

        if ($user) {
            if ($validated['action'] === 'approve') {
                $result = $this->reviewService->approve($report, $user, $validated['notes'] ?? '');
            } else {
                $result = $this->reviewService->requestAdjustment($report, $user, $validated['notes'] ?? '');
            }
        } else {
            $report->update([
                'status' => $validated['action'] === 'approve' ? 'Aprovado' : 'Ajuste Solicitado',
                'review_notes' => $validated['notes'] ?? '',
            ]);
            $result = ['status' => $report->status];
        }

        return response()->json([
            'status' => $report->fresh()->status,
            'result' => $result,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function serializeReport(DailyWorkReport $report): array
    {
        return [
            'id' => $report->id,
            'project_id' => $report->project_id,
            'report_date' => $report->report_date,
            'weather_morning' => $report->weather_morning,
            'weather_afternoon' => $report->weather_afternoon,
            'headcount' => (int) $report->headcount,
            'completed_services' => $report->completed_services,
            'status' => $report->status,
            'review_notes' => $report->review_notes ?? '',
            'photos' => $report->photoRecords
                ->map(fn (RdoPhoto $photo): array => [
                    'id' => (string) $photo->id,
                    'name' => $photo->original_name ?: basename($photo->photo_path),
                    'sizeKb' => (int) ($photo->size_kb ?? 0),
                    'caption' => $photo->caption ?? '',
                    'storage_disk' => $photo->storage_disk,
                    'previewUrl' => $this->r2Storage->resolveDirectUrl(
                        $photo->storage_disk ?: 'r2',
                        $photo->photo_path,
                        $photo->updated_at?->getTimestamp() ?? 0
                    ) ?? "/api/construction/rdo/{$report->id}/photos/{$photo->id}?inline=1",
                ])
                ->values()
                ->all(),
        ];
    }
}
