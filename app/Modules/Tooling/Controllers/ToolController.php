<?php

namespace App\Modules\Tooling\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Inventory\Services\InventoryImageService;
use App\Modules\Projects\Models\Project;
use App\Modules\Tooling\Models\ResponsibilityTerm;
use App\Modules\Tooling\Models\Tool;
use App\Modules\Tooling\Services\ToolingService;
use App\Support\CloudflareR2StorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class ToolController extends Controller
{
    public const string THUMBNAIL_DIRECTORY = 'tooling/thumbnails';

    public function __construct(
        protected ToolingService $toolingService,
        protected InventoryImageService $imageService,
        protected CloudflareR2StorageService $r2Storage,
    ) {}

    /**
     * Página principal do módulo de Ferramentaria com dados reais do banco.
     */
    public function page(): Response
    {
        $tools = Tool::with(['currentTerm.requester'])
            ->latest()
            ->get()
            ->map(fn (Tool $tool): array => $this->serializeTool($tool))
            ->values();

        $projects = Project::query()
            ->select(['id', 'code', 'client_name'])
            ->orderBy('code')
            ->get();

        $activeTerms = ResponsibilityTerm::query()
            ->whereIn('status', ['active', 'partial'])
            ->latest()
            ->get(['id', 'term_number', 'requester_name']);

        $movements = $this->toolingService->listMovements(['limit' => 100]);

        return Inertia::render('Tooling/Index', [
            'initialTools' => $tools,
            'initialMovements' => $movements,
            'projects' => $projects,
            'activeTerms' => $activeTerms,
        ]);
    }

    /**
     * Listagem de ferramentas com filtros de status e categoria.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Tool::with(['currentTerm.requester']);

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->query('category'));
        }

        if ($request->filled('search')) {
            $search = (string) $request->query('search');
            $normalizedId = ltrim($search, '#');

            $query->where(function ($q) use ($search, $normalizedId) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%");

                if ($normalizedId !== '' && ctype_digit($normalizedId)) {
                    $q->orWhere('id', (int) $normalizedId);
                }
            });
        }

        $tools = $query->latest()->get()->map(fn (Tool $tool): array => $this->serializeTool($tool))->values();

        return response()->json($tools);
    }

    /**
     * Histórico em timeline vertical de movimentações das ferramentas (retiradas e devoluções).
     */
    public function movements(Request $request): JsonResponse
    {
        $movements = $this->toolingService->listMovements([
            'tool_id' => $request->query('tool_id'),
            'event_type' => $request->query('event_type'),
            'search' => $request->query('search'),
            'limit' => $request->query('limit', 100),
        ]);

        return response()->json([
            'data' => $movements,
            'total' => count($movements),
        ]);
    }

    /**
     * Exibe a thumbnail WebP 600x600 armazenada da ferramenta.
     */
    public function thumbnail(Tool $tool): StreamedResponse|RedirectResponse
    {
        if (! filled($tool->thumbnail_path)) {
            abort(404, 'Thumbnail não encontrada para esta ferramenta.');
        }

        return $this->r2Storage->streamResponse(
            (string) ($tool->thumbnail_disk ?: 'local'),
            (string) $tool->thumbnail_path,
            "ferramenta-{$tool->id}.webp",
            'image/webp',
            true
        );
    }

    /**
     * Cadastro de nova ferramenta com ID numérico único gerado pelo sistema e foto opcional.
     */
    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'serial_number' => 'nullable|string|max:100',
            'status' => 'nullable|in:available,in_field,maintenance',
            'notes' => 'nullable|string',
            'image' => 'nullable|file|image|max:10240',
            'image_url' => 'nullable|url:http,https|max:2048',
        ]);

        $thumbnailAttributes = $this->resolveThumbnailPayload(
            $request->file('image'),
            isset($validated['image_url']) ? (string) $validated['image_url'] : null,
            (string) $validated['name']
        );

        $tool = $this->toolingService->createTool([
            ...$validated,
            ...$thumbnailAttributes,
        ]);

        $freshTool = $tool->fresh(['currentTerm.requester']) ?? $tool;

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Ferramenta cadastrada com sucesso.',
                'tool' => $this->serializeTool($freshTool),
            ], 201);
        }

        return back()->with('success', 'Ferramenta cadastrada com sucesso.');
    }

    /**
     * Atualização de dados cadastrais e foto da ferramenta.
     */
    public function update(Request $request, Tool $tool): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'serial_number' => 'nullable|string|max:100',
            'status' => 'nullable|in:available,in_field,maintenance',
            'notes' => 'nullable|string',
            'image' => 'nullable|file|image|max:10240',
            'image_url' => 'nullable|url:http,https|max:2048',
            'remove_image' => 'nullable|boolean',
        ]);

        $previousDisk = $tool->thumbnail_disk;
        $previousPath = $tool->thumbnail_path;
        $shouldDeletePrevious = false;

        $updatePayload = [
            'name' => $validated['name'],
            'category' => $validated['category'],
            'serial_number' => $validated['serial_number'] ?? $tool->serial_number,
            'status' => $validated['status'] ?? $tool->status,
            'notes' => $validated['notes'] ?? $tool->notes,
        ];

        $uploadedImage = $request->file('image');
        $incomingImageUrl = isset($validated['image_url']) ? trim((string) $validated['image_url']) : '';

        if ($uploadedImage instanceof UploadedFile) {
            $thumbnailAttributes = $this->resolveThumbnailPayload($uploadedImage, null, (string) $validated['name']);
            $updatePayload = [...$updatePayload, ...$thumbnailAttributes];
            $shouldDeletePrevious = true;
        } elseif ($incomingImageUrl !== '' && ($incomingImageUrl !== (string) $tool->thumbnail_source_url || ! filled($tool->thumbnail_path))) {
            $thumbnailAttributes = $this->resolveThumbnailPayload(null, $incomingImageUrl, (string) $validated['name']);
            $updatePayload = [...$updatePayload, ...$thumbnailAttributes];
            $shouldDeletePrevious = true;
        } elseif ($request->boolean('remove_image')) {
            $updatePayload['thumbnail_disk'] = null;
            $updatePayload['thumbnail_path'] = null;
            $updatePayload['thumbnail_source_url'] = null;
            $shouldDeletePrevious = true;
        }

        $tool->update($updatePayload);

        if ($shouldDeletePrevious && filled($previousPath) && $previousPath !== $tool->thumbnail_path) {
            $this->imageService->deleteThumbnail($previousDisk, $previousPath);
        }

        $freshTool = $tool->fresh(['currentTerm.requester']) ?? $tool;

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Ferramenta atualizada com sucesso.',
                'tool' => $this->serializeTool($freshTool),
            ]);
        }

        return back()->with('success', 'Ferramenta atualizada com sucesso.');
    }

    /**
     * Processa upload ou link de imagem da ferramenta convertendo para WebP 600x600.
     *
     * @return array{
     *     thumbnail_disk?: string,
     *     thumbnail_path?: string,
     *     thumbnail_source_url?: ?string
     * }
     */
    protected function resolveThumbnailPayload(
        mixed $uploadedFile,
        ?string $imageUrl,
        string $name
    ): array {
        if ($uploadedFile instanceof UploadedFile) {
            try {
                $stored = $this->imageService->storeFromUploadedFile($uploadedFile, $name, self::THUMBNAIL_DIRECTORY);

                return [
                    'thumbnail_disk' => $stored['disk'],
                    'thumbnail_path' => $stored['path'],
                    'thumbnail_source_url' => null,
                ];
            } catch (Throwable $exception) {
                throw ValidationException::withMessages([
                    'image' => [$exception->getMessage()],
                ]);
            }
        }

        $trimmedUrl = trim((string) $imageUrl);
        if ($trimmedUrl !== '') {
            try {
                $stored = $this->imageService->storeFromUrl($trimmedUrl, $name, self::THUMBNAIL_DIRECTORY);

                return [
                    'thumbnail_disk' => $stored['disk'],
                    'thumbnail_path' => $stored['path'],
                    'thumbnail_source_url' => $stored['source_url'],
                ];
            } catch (Throwable $exception) {
                throw ValidationException::withMessages([
                    'image_url' => [$exception->getMessage()],
                ]);
            }
        }

        return [];
    }

    /**
     * Serializa uma ferramenta com os dados do termo vigente e URL da foto para o frontend.
     *
     * @return array{
     *     id: int,
     *     name: string,
     *     category: string,
     *     serial_number: ?string,
     *     status: string,
     *     notes: ?string,
     *     thumbnail_url: ?string,
     *     thumbnail_source_url: ?string,
     *     current_responsibility_term_id: ?int,
     *     current_term_number: ?string,
     *     current_holder_name: ?string,
     *     created_at: ?string
     * }
     */
    protected function serializeTool(Tool $tool): array
    {
        return [
            'id' => $tool->id,
            'name' => $tool->name,
            'category' => $tool->category,
            'serial_number' => $tool->serial_number,
            'status' => $tool->status,
            'notes' => $tool->notes,
            'thumbnail_url' => $tool->thumbnailUrl(),
            'thumbnail_source_url' => $tool->thumbnail_source_url,
            'current_responsibility_term_id' => $tool->current_responsibility_term_id,
            'current_term_number' => $tool->currentTerm?->term_number,
            'current_holder_name' => $tool->currentTerm?->requester_name,
            'created_at' => $tool->created_at?->format('Y-m-d'),
        ];
    }
}
