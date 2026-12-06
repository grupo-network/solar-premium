<?php

namespace App\Modules\Inventory\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Inventory\Models\InventoryMovement;
use App\Modules\Inventory\Services\InventoryImageService;
use App\Modules\Inventory\Services\InventoryStockService;
use App\Modules\Projects\Models\Project;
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

class InventoryItemController extends Controller
{
    public function __construct(
        public InventoryImageService $imageService,
        public CloudflareR2StorageService $r2Storage,
    ) {}

    /**
     * Página principal do módulo de Almoxarifado com dados reais do banco.
     */
    public function page(): Response
    {
        $items = InventoryItem::query()
            ->orderByRaw('LOWER(description) ASC')
            ->orderBy('id')
            ->get()
            ->map(fn (InventoryItem $item): array => self::serializeItem($item))
            ->values();

        $projects = Project::query()
            ->select(['id', 'code', 'client_name'])
            ->orderBy('code')
            ->get();

        $movements = InventoryMovement::query()
            ->with(['item', 'user', 'project'])
            ->latest()
            ->limit(100)
            ->get()
            ->map(fn (InventoryMovement $movement): array => InventoryMovementController::serializeMovement($movement))
            ->values();

        return Inertia::render('Inventory/Index', [
            'initialItems' => $items,
            'initialMovements' => $movements,
            'projects' => $projects,
        ]);
    }

    /**
     * Listagem de insumos de almoxarifado.
     */
    public function index(Request $request): JsonResponse
    {
        $query = InventoryItem::query();

        if ($request->filled('location') && in_array($request->query('location'), InventoryItem::LOCATIONS, true)) {
            $query->where('location', (string) $request->query('location'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->query('category'));
        }

        if ($request->filled('search')) {
            $search = (string) $request->query('search');
            $normalizedId = ltrim($search, '#');

            $query->where(function ($q) use ($search, $normalizedId) {
                $q->where('description', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");

                if ($normalizedId !== '' && ctype_digit($normalizedId)) {
                    $q->orWhere('id', (int) $normalizedId);
                }
            });
        }

        $items = $query
            ->orderByRaw('LOWER(description) ASC')
            ->orderBy('id')
            ->get()
            ->map(fn (InventoryItem $item): array => self::serializeItem($item))
            ->values();

        return response()->json($items);
    }

    /**
     * Exibe a thumbnail WebP 600x600 armazenada do insumo.
     */
    public function thumbnail(InventoryItem $item): StreamedResponse|RedirectResponse
    {
        if (! filled($item->thumbnail_path)) {
            abort(404, 'Thumbnail não encontrada para este insumo.');
        }

        return $this->r2Storage->streamResponse(
            (string) ($item->thumbnail_disk ?: 'local'),
            (string) $item->thumbnail_path,
            "insumo-{$item->id}.webp",
            'image/webp',
            true
        );
    }

    /**
     * Cadastro de novo insumo de estoque (com suporte opcional a estoque inicial).
     */
    public function store(Request $request, InventoryStockService $stockService): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:20',
            'location' => 'nullable|in:internal,external',
            'current_quantity' => 'nullable|numeric|min:0',
            'minimum_quantity' => 'nullable|numeric|min:0',
            'average_unit_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'image' => 'nullable|file|image|max:10240',
            'image_url' => 'nullable|url:http,https|max:2048',
        ]);

        $thumbnailAttributes = $this->resolveThumbnailPayload(
            $request->file('image'),
            isset($validated['image_url']) ? (string) $validated['image_url'] : null,
            (string) $validated['description']
        );

        $initialQuantity = (float) ($validated['current_quantity'] ?? 0.0);
        $unitCost = (float) ($validated['average_unit_cost'] ?? 0.0);

        $item = InventoryItem::create([
            'description' => $validated['description'],
            'category' => $validated['category'],
            'unit' => $validated['unit'],
            'location' => $validated['location'] ?? InventoryItem::LOCATION_INTERNAL,
            'current_quantity' => 0.0,
            'minimum_quantity' => (float) ($validated['minimum_quantity'] ?? 0.0),
            'average_unit_cost' => $unitCost,
            'notes' => $validated['notes'] ?? null,
            ...$thumbnailAttributes,
        ]);

        $initialMovement = null;
        if ($initialQuantity > 0) {
            $initialMovement = $stockService->applyStockEntry(
                $item->id,
                $initialQuantity,
                $unitCost,
                [
                    'supplier' => 'Saldo inicial no cadastro',
                ]
            );

            if ($initialMovement instanceof InventoryMovement) {
                $initialMovement->load(['item', 'user', 'project']);
            }
        }

        $freshItem = $item->fresh() ?? $item;

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Insumo cadastrado com sucesso.',
                'item' => self::serializeItem($freshItem),
                'movement' => $initialMovement instanceof InventoryMovement
                    ? InventoryMovementController::serializeMovement($initialMovement)
                    : null,
            ], 201);
        }

        return back()->with('success', 'Insumo cadastrado com sucesso.');
    }

    /**
     * Atualização de dados cadastrais do insumo.
     */
    public function update(Request $request, InventoryItem $item): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'unit' => 'required|string|max:20',
            'minimum_quantity' => 'nullable|numeric|min:0',
            'average_unit_cost' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
            'image' => 'nullable|file|image|max:10240',
            'image_url' => 'nullable|url:http,https|max:2048',
            'remove_image' => 'nullable|boolean',
        ]);

        $previousDisk = $item->thumbnail_disk;
        $previousPath = $item->thumbnail_path;
        $shouldDeletePrevious = false;

        $updatePayload = [
            'description' => $validated['description'],
            'category' => $validated['category'],
            'unit' => $validated['unit'],
            'minimum_quantity' => (float) ($validated['minimum_quantity'] ?? $item->minimum_quantity),
            'average_unit_cost' => (float) ($validated['average_unit_cost'] ?? $item->average_unit_cost),
            'notes' => array_key_exists('notes', $validated) ? $validated['notes'] : $item->notes,
        ];

        $uploadedImage = $request->file('image');
        $incomingImageUrl = isset($validated['image_url']) ? trim((string) $validated['image_url']) : '';

        if ($uploadedImage instanceof UploadedFile) {
            $thumbnailAttributes = $this->resolveThumbnailPayload($uploadedImage, null, (string) $validated['description']);
            $updatePayload = [...$updatePayload, ...$thumbnailAttributes];
            $shouldDeletePrevious = true;
        } elseif ($incomingImageUrl !== '' && ($incomingImageUrl !== (string) $item->thumbnail_source_url || ! filled($item->thumbnail_path))) {
            $thumbnailAttributes = $this->resolveThumbnailPayload(null, $incomingImageUrl, (string) $validated['description']);
            $updatePayload = [...$updatePayload, ...$thumbnailAttributes];
            $shouldDeletePrevious = true;
        } elseif ($request->boolean('remove_image')) {
            $updatePayload['thumbnail_disk'] = null;
            $updatePayload['thumbnail_path'] = null;
            $updatePayload['thumbnail_source_url'] = null;
            $shouldDeletePrevious = true;
        }

        $item->update($updatePayload);

        if ($shouldDeletePrevious && filled($previousPath) && $previousPath !== $item->thumbnail_path) {
            $stillReferenced = InventoryItem::query()
                ->where('id', '!=', $item->id)
                ->where('thumbnail_path', $previousPath)
                ->exists();

            if (! $stillReferenced) {
                $this->imageService->deleteThumbnail($previousDisk, $previousPath);
            }
        }

        $freshItem = $item->fresh() ?? $item;

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Insumo atualizado com sucesso.',
                'item' => self::serializeItem($freshItem),
            ]);
        }

        return back()->with('success', 'Insumo atualizado com sucesso.');
    }

    /**
     * Importação em lote de insumos com saldo atual, mínimo, custo médio e link de imagem.
     */
    public function import(Request $request, InventoryStockService $stockService): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'location' => 'nullable|in:internal,external',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.category' => 'nullable|string|max:100',
            'items.*.unit' => 'nullable|string|max:20',
            'items.*.location' => 'nullable|in:internal,external',
            'items.*.current_quantity' => 'nullable|numeric|min:0',
            'items.*.minimum_quantity' => 'nullable|numeric|min:0',
            'items.*.average_unit_cost' => 'nullable|numeric|min:0',
            'items.*.notes' => 'nullable|string',
            'items.*.image_url' => 'nullable|string|max:2048',
        ]);

        $location = (string) ($validated['location'] ?? InventoryItem::LOCATION_INTERNAL);
        $descriptions = array_values(array_unique(array_column($validated['items'], 'description')));
        $existingThumbnails = InventoryItem::query()
            ->where('location', $location)
            ->whereIn('description', $descriptions)
            ->get(['description', 'thumbnail_disk', 'thumbnail_path'])
            ->keyBy('description');

        $preparedItems = [];
        $imagesImportedCount = 0;
        $imageWarnings = [];
        $thumbnailsToCleanup = [];

        foreach ($validated['items'] as $row) {
            $description = (string) $row['description'];
            $imageUrl = isset($row['image_url']) ? trim((string) $row['image_url']) : '';

            if ($imageUrl !== '') {
                try {
                    $stored = $this->imageService->storeFromUrl($imageUrl, $description);
                    $row['thumbnail_disk'] = $stored['disk'];
                    $row['thumbnail_path'] = $stored['path'];
                    $row['thumbnail_source_url'] = $stored['source_url'];
                    $imagesImportedCount++;

                    $existing = $existingThumbnails->get($description);
                    if ($existing instanceof InventoryItem && filled($existing->thumbnail_path)) {
                        $thumbnailsToCleanup[] = [
                            'disk' => $existing->thumbnail_disk,
                            'path' => $existing->thumbnail_path,
                        ];
                    }
                } catch (Throwable $exception) {
                    $imageWarnings[] = [
                        'description' => $description,
                        'image_url' => $imageUrl,
                        'reason' => $exception->getMessage(),
                    ];
                }
            }

            $preparedItems[] = $row;
        }

        $importedCount = $stockService->importBatch($preparedItems, $location);

        foreach ($thumbnailsToCleanup as $staleThumbnail) {
            $stillReferenced = InventoryItem::query()
                ->where('thumbnail_path', $staleThumbnail['path'])
                ->exists();

            if (! $stillReferenced) {
                $this->imageService->deleteThumbnail($staleThumbnail['disk'], $staleThumbnail['path']);
            }
        }

        $items = InventoryItem::where('location', $location)
            ->whereIn('description', $descriptions)
            ->orderByRaw('LOWER(description) ASC')
            ->orderBy('id')
            ->get()
            ->map(fn (InventoryItem $item): array => self::serializeItem($item))
            ->values();

        if ($request->wantsJson()) {
            return response()->json([
                'message' => "{$importedCount} insumo(s) importado(s) com sucesso.",
                'imported_count' => $importedCount,
                'images_imported_count' => $imagesImportedCount,
                'image_warnings' => $imageWarnings,
                'items' => $items,
            ]);
        }

        return back()->with('success', "{$importedCount} insumo(s) importado(s) com sucesso.");
    }

    /**
     * Processa upload ou link de imagem para cadastro/edição manual, retornando erro 422 em caso de falha.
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
        string $description
    ): array {
        if ($uploadedFile instanceof UploadedFile) {
            try {
                $stored = $this->imageService->storeFromUploadedFile($uploadedFile, $description);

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
                $stored = $this->imageService->storeFromUrl($trimmedUrl, $description);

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
     * Padroniza o payload JSON/Inertia de um insumo incluindo localização e URL da thumbnail.
     *
     * @return array{
     *     id: int,
     *     description: string,
     *     category: string,
     *     unit: string,
     *     location: string,
     *     current_quantity: float,
     *     minimum_quantity: float,
     *     average_unit_cost: float,
     *     notes: ?string,
     *     thumbnail_url: ?string,
     *     thumbnail_source_url: ?string,
     *     created_at: ?string
     * }
     */
    public static function serializeItem(InventoryItem $item): array
    {
        return [
            'id' => $item->id,
            'description' => $item->description,
            'category' => $item->category,
            'unit' => $item->unit,
            'location' => (string) ($item->location ?: InventoryItem::LOCATION_INTERNAL),
            'current_quantity' => (float) $item->current_quantity,
            'minimum_quantity' => (float) $item->minimum_quantity,
            'average_unit_cost' => (float) $item->average_unit_cost,
            'notes' => $item->notes,
            'thumbnail_url' => $item->thumbnailUrl(),
            'thumbnail_source_url' => $item->thumbnail_source_url,
            'created_at' => $item->created_at?->format('Y-m-d'),
        ];
    }
}
