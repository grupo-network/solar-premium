import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { isMobileTouchDevice, optimizeCapturedImage } from '@/lib/image-capture';
import {
    Package,
    CheckCircle2,
    AlertCircle,
    Upload,
    Trash2,
    Image as ImageIcon,
    Camera,
    Loader2,
    X,
    Warehouse,
    Truck,
} from 'lucide-react';
import { getLocationLabel, type InventoryLocation } from './InventoryDataGrid';

export interface InventoryItemFormData {
    id?: number;
    description: string;
    category: string;
    unit: string;
    location?: InventoryLocation;
    current_quantity?: number;
    minimum_quantity: number;
    average_unit_cost: number;
    notes?: string;
    thumbnail_url?: string | null;
    thumbnail_source_url?: string | null;
    imageFile?: File | null;
    removeImage?: boolean;
}

interface InventoryItemSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    itemToEdit?: InventoryItemFormData | null;
    defaultLocation?: InventoryLocation;
    initialImageFile?: File | null;
    onSave: (data: InventoryItemFormData) => Promise<boolean | void>;
}

const CATEGORIES = [
    'Cabos e Condutores',
    'Conectores e Terminais',
    'Disjuntores e Proteção',
    'Estruturas de Fixação',
    'Eletrocalhas e Eletrodutos',
    'Módulos Fotovoltaicos',
    'Inversores e Otimizadores',
    'Consumíveis Gerais',
    'Outros',
];

const UNITS = ['un', 'm', 'cx', 'kg', 'rl', 'pc', 'par', 'kit'];
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export function InventoryItemSheet({
    open,
    onOpenChange,
    itemToEdit,
    defaultLocation = 'internal',
    initialImageFile,
    onSave,
}: InventoryItemSheetProps) {
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [unit, setUnit] = useState('un');
    const [location, setLocation] = useState<InventoryLocation>(defaultLocation);
    const [currentQuantity, setCurrentQuantity] = useState('0');
    const [minimumQuantity, setMinimumQuantity] = useState('0');
    const [averageUnitCost, setAverageUnitCost] = useState('0.00');
    const [notes, setNotes] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageFilePreview, setImageFilePreview] = useState<string | null>(null);
    const [previewLoadError, setPreviewLoadError] = useState(false);
    const [removeImage, setRemoveImage] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [optimizingImage, setOptimizingImage] = useState(false);
    const [isWebcamOpen, setIsWebcamOpen] = useState(false);
    const [webcamStarting, setWebcamStarting] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const descriptionInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const isMobile = isMobileTouchDevice();

    const stopWebcam = useCallback(() => {
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((track) => track.stop());
            mediaStreamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsWebcamOpen(false);
        setWebcamStarting(false);
    }, []);

    const applySelectedFile = useCallback(async (file: File | null) => {
        if (!file) {
            return;
        }

        if (file.type && !file.type.startsWith('image/')) {
            setErrorMessage('Selecione um arquivo de imagem válido (JPG, PNG, WebP, GIF).');
            return;
        }

        setErrorMessage(null);
        setOptimizingImage(true);
        try {
            const optimized = await optimizeCapturedImage(file);

            if (optimized.size > MAX_IMAGE_SIZE_BYTES) {
                setErrorMessage('A imagem selecionada excede o limite de 10 MB.');
                return;
            }

            setImageFile(optimized);
            setRemoveImage(false);
            setPreviewLoadError(false);
        } finally {
            setOptimizingImage(false);
        }
    }, []);

    useEffect(() => {
        if (!open) {
            stopWebcam();
            return;
        }

        if (itemToEdit) {
            setDescription(itemToEdit.description || '');
            setCategory(itemToEdit.category || CATEGORIES[0]);
            setUnit(itemToEdit.unit || 'un');
            setLocation(itemToEdit.location || 'internal');
            setCurrentQuantity(String(itemToEdit.current_quantity ?? 0));
            setMinimumQuantity(String(itemToEdit.minimum_quantity ?? 0));
            setAverageUnitCost(String(itemToEdit.average_unit_cost ?? 0));
            setNotes(itemToEdit.notes || '');
            setImageFile(null);
        } else {
            setDescription('');
            setCategory(CATEGORIES[0]);
            setUnit('un');
            setLocation(defaultLocation);
            setCurrentQuantity('0');
            setMinimumQuantity('0');
            setAverageUnitCost('0.00');
            setNotes('');
            if (initialImageFile) {
                void applySelectedFile(initialImageFile);
                window.setTimeout(() => {
                    descriptionInputRef.current?.focus();
                }, 150);
            } else {
                setImageFile(null);
            }
        }
        setRemoveImage(false);
        setPreviewLoadError(false);
        setErrorMessage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (cameraInputRef.current) {
            cameraInputRef.current.value = '';
        }
    }, [itemToEdit, defaultLocation, initialImageFile, open, applySelectedFile, stopWebcam]);

    useEffect(() => {
        return () => {
            stopWebcam();
        };
    }, [stopWebcam]);

    useEffect(() => {
        if (isWebcamOpen && videoRef.current && mediaStreamRef.current) {
            videoRef.current.srcObject = mediaStreamRef.current;
            void videoRef.current.play().catch(() => {});
        }
    }, [isWebcamOpen]);

    useEffect(() => {
        if (!imageFile) {
            setImageFilePreview(null);
            return;
        }

        const objectUrl = URL.createObjectURL(imageFile);
        setImageFilePreview(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [imageFile]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const picked = e.target.files?.[0] ?? null;
        e.target.value = '';
        void applySelectedFile(picked);
    };

    const handleStartDesktopCamera = async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            cameraInputRef.current?.click();
            return;
        }

        setErrorMessage(null);
        setWebcamStarting(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: 'environment' },
                    width: { ideal: 1280 },
                    height: { ideal: 1280 },
                },
                audio: false,
            });
            mediaStreamRef.current = stream;
            setIsWebcamOpen(true);
        } catch {
            // Sem webcam disponível ou permissão negada: cai no seletor de arquivo sem travar o fluxo
            setErrorMessage('Câmera indisponível neste dispositivo. Selecione uma imagem do arquivo.');
            fileInputRef.current?.click();
        } finally {
            setWebcamStarting(false);
        }
    };

    const handleCaptureWebcamFrame = () => {
        const video = videoRef.current;
        if (!video || video.videoWidth < 1 || video.videoHeight < 1) {
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
            (blob) => {
                stopWebcam();
                if (!blob) {
                    setErrorMessage('Não foi possível capturar a imagem da câmera.');
                    return;
                }
                const capturedFile = new File([blob], `foto-insumo-${Date.now()}.jpg`, {
                    type: 'image/jpeg',
                    lastModified: Date.now(),
                });
                void applySelectedFile(capturedFile);
            },
            'image/jpeg',
            0.9,
        );
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        void applySelectedFile(e.dataTransfer.files?.[0] ?? null);
    };

    const handleRemoveImage = () => {
        stopWebcam();
        setImageFile(null);
        setRemoveImage(true);
        setPreviewLoadError(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (cameraInputRef.current) {
            cameraInputRef.current.value = '';
        }
    };

    const activePreviewUrl =
        imageFilePreview ||
        (!removeImage ? itemToEdit?.thumbnail_url ?? null : null);

    useEffect(() => {
        setPreviewLoadError(false);
    }, [activePreviewUrl]);

    const hasVisiblePreview = Boolean(activePreviewUrl) && !previewLoadError;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!description.trim()) {
            setErrorMessage('A descrição do item é obrigatória.');
            return;
        }

        setLoading(true);
        try {
            await onSave({
                id: itemToEdit?.id,
                description: description.trim(),
                category,
                unit,
                location,
                ...(!itemToEdit ? { current_quantity: Math.max(0, parseFloat(currentQuantity) || 0) } : {}),
                minimum_quantity: parseFloat(minimumQuantity) || 0,
                average_unit_cost: parseFloat(averageUnitCost) || 0,
                notes: notes.trim(),
                imageFile,
                removeImage,
            });
            onOpenChange(false);
        } catch (err: any) {
            setErrorMessage(err?.response?.data?.message || err?.message || 'Erro ao salvar insumo.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-lg bg-surface border-l border-border-subtle p-6 overflow-y-auto"
            >
                <form onSubmit={handleSubmit} className="flex flex-col h-full space-y-6">
                    <SheetHeader className="text-left space-y-2 border-b border-border-subtle/60 pb-4">
                        <div className="flex items-center gap-2">
                            <div className="size-8 rounded-lg bg-primary-container/20 text-primary-container flex items-center justify-center">
                                <Package className="w-4 h-4" />
                            </div>
                            <SheetTitle className="font-headline text-xl text-on-surface">
                                {itemToEdit ? 'Editar Insumo' : 'Novo Insumo'}
                            </SheetTitle>
                        </div>
                        <SheetDescription className="text-on-surface-variant text-sm font-sans">
                            Cadastre cabos, conectores, proteções e materiais do almoxarifado solar.
                        </SheetDescription>
                    </SheetHeader>

                    {errorMessage && (
                        <div
                            role="alert"
                            className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-center gap-2"
                        >
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="space-y-4 flex-1">
                        {/* Estoque / Custódia de Destino */}
                        {!itemToEdit ? (
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-on-surface-variant">
                                    Lista de estoque <span className="text-warning">*</span>
                                </Label>
                                <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface-container-low rounded-lg border border-border-subtle">
                                    <button
                                        type="button"
                                        onClick={() => setLocation('internal')}
                                        className={`py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                            location === 'internal'
                                                ? 'bg-surface-container-high text-on-surface shadow-xs'
                                                : 'text-on-surface-variant hover:text-on-surface'
                                        }`}
                                    >
                                        <Warehouse className="w-3.5 h-3.5" />
                                        <span>Almoxarifado interno</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setLocation('external')}
                                        className={`py-1.5 px-2.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                            location === 'external'
                                                ? 'bg-surface-container-high text-on-surface shadow-xs'
                                                : 'text-on-surface-variant hover:text-on-surface'
                                        }`}
                                    >
                                        <Truck className="w-3.5 h-3.5" />
                                        <span>Equipe externa</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-border-subtle/60 flex items-center justify-between text-xs">
                                <span className="text-on-surface-variant">Lista de estoque</span>
                                <span className="inline-flex items-center gap-1.5 font-medium text-on-surface">
                                    {location === 'external' ? (
                                        <Truck className="w-3.5 h-3.5 text-on-surface-variant" />
                                    ) : (
                                        <Warehouse className="w-3.5 h-3.5 text-on-surface-variant" />
                                    )}
                                    {getLocationLabel(location)}
                                </span>
                            </div>
                        )}

                        {/* Imagem / Thumbnail do Insumo */}
                        <div className="space-y-2">
                            <Label className="text-xs font-medium text-on-surface-variant ">
                                Foto do insumo
                            </Label>

                            {isWebcamOpen ? (
                                <div className="rounded-xl border border-primary-container/50 bg-surface-container-low overflow-hidden space-y-3 p-3">
                                    <div className="relative aspect-square max-h-64 mx-auto rounded-lg overflow-hidden bg-black border border-border-subtle">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex items-center justify-center gap-2">
                                        <Button
                                            type="button"
                                            variant="sunrise"
                                            size="sm"
                                            onClick={handleCaptureWebcamFrame}
                                            className="gap-1.5"
                                        >
                                            <Camera className="w-4 h-4" />
                                            <span>Capturar foto</span>
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={stopWebcam}
                                            className="gap-1 text-on-surface-variant hover:text-on-surface"
                                        >
                                            <X className="w-4 h-4" />
                                            <span>Cancelar</span>
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                    className={`p-3 rounded-xl border transition-colors flex items-center gap-4 ${
                                        isDragging
                                            ? 'border-primary-container bg-primary-container/10'
                                            : 'border-border-subtle/70 bg-surface-container-low'
                                    }`}
                                >
                                    <div className="size-20 rounded-lg overflow-hidden border border-border-subtle bg-surface-container-lowest shrink-0 flex items-center justify-center relative">
                                        {optimizingImage ? (
                                            <Loader2 className="w-6 h-6 text-primary animate-spin" />
                                        ) : hasVisiblePreview && activePreviewUrl ? (
                                            <img
                                                src={activePreviewUrl}
                                                alt="Pré-visualização do insumo"
                                                onError={() => setPreviewLoadError(true)}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <ImageIcon className="w-7 h-7 text-on-surface-variant/35" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {/* Botão Tirar Foto: no celular abre câmera traseira nativa direto; no desktop abre webcam */}
                                            {isMobile ? (
                                                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium shadow-xs hover:bg-primary/90 transition-colors">
                                                    <Camera className="w-3.5 h-3.5" />
                                                    <span>{activePreviewUrl ? 'Nova foto' : 'Tirar foto'}</span>
                                                    <input
                                                        ref={cameraInputRef}
                                                        type="file"
                                                        accept="image/*"
                                                        capture="environment"
                                                        onChange={handleFileChange}
                                                        className="sr-only"
                                                    />
                                                </label>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={handleStartDesktopCamera}
                                                        disabled={webcamStarting || optimizingImage}
                                                        className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium shadow-xs hover:bg-primary/90 transition-colors disabled:opacity-60"
                                                    >
                                                        {webcamStarting ? (
                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                        ) : (
                                                            <Camera className="w-3.5 h-3.5" />
                                                        )}
                                                        <span>{activePreviewUrl ? 'Nova foto' : 'Tirar foto'}</span>
                                                    </button>
                                                    <input
                                                        ref={cameraInputRef}
                                                        type="file"
                                                        accept="image/*"
                                                        capture="environment"
                                                        onChange={handleFileChange}
                                                        className="sr-only"
                                                    />
                                                </>
                                            )}

                                            {/* Botão Galeria / Arquivo (sem capture, permite escolher foto já salva) */}
                                            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface-container border border-border-subtle text-xs font-medium text-on-surface hover:border-primary-container/60 hover:text-primary-container transition-colors">
                                                <Upload className="w-3.5 h-3.5" />
                                                <span>Galeria / arquivo</span>
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                    className="sr-only"
                                                />
                                            </label>

                                            {activePreviewUrl && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={handleRemoveImage}
                                                    className="h-8 px-3 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 gap-1"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                    Remover
                                                </Button>
                                            )}
                                        </div>

                                        {(optimizingImage || imageFile) && (
                                            <p className="text-[11px] text-on-surface-variant/80 leading-snug">
                                                {optimizingImage
                                                    ? 'Preparando foto...'
                                                    : `Foto selecionada: ${imageFile?.name}`}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Descrição Detalhada */}
                        <div className="space-y-1.5">
                            <Label htmlFor="item-desc" className="text-xs font-medium text-on-surface-variant ">
                                Descrição detalhada <span className="text-warning">*</span>
                            </Label>
                            <Input
                                ref={descriptionInputRef}
                                id="item-desc"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Ex: Cabo Solar 6mm Preto 1.8kV Cobre Estanhado"
                                className="bg-surface-container-low border-border-subtle text-on-surface"
                                required
                            />
                        </div>

                        {/* Categoria e Unidade de Medida */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="item-cat" className="text-xs font-medium text-on-surface-variant ">
                                    Categoria <span className="text-warning">*</span>
                                </Label>
                                <select
                                    id="item-cat"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm px-3 focus:outline-none focus:ring-1 focus:ring-primary-container"
                                >
                                    {CATEGORIES.map((c) => (
                                        <option key={c} value={c} className="bg-surface-container-high text-on-surface">
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="item-unit" className="text-xs font-medium text-on-surface-variant ">
                                    Unidade de medida <span className="text-warning">*</span>
                                </Label>
                                <select
                                    id="item-unit"
                                    value={unit}
                                    onChange={(e) => setUnit(e.target.value)}
                                    className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm px-3 focus:outline-none focus:ring-1 focus:ring-primary-container"
                                >
                                    {UNITS.map((u) => (
                                        <option key={u} value={u} className="bg-surface-container-high text-on-surface">
                                            {u.toUpperCase()}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Estoque Atual (no cadastro), Estoque Mínimo e Custo Médio */}
                        <div className={`grid grid-cols-1 gap-3 ${itemToEdit ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
                            {!itemToEdit && (
                                <div className="space-y-1.5">
                                    <Label htmlFor="item-current" className="text-xs font-medium text-on-surface-variant ">
                                        Estoque atual
                                    </Label>
                                    <Input
                                        id="item-current"
                                        type="number"
                                        step="any"
                                        min="0"
                                        value={currentQuantity}
                                        onChange={(e) => setCurrentQuantity(e.target.value)}
                                        placeholder="0"
                                        className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                    />
                                    <p className="text-[11px] text-on-surface-variant/80">
                                        Saldo inicial em estoque
                                    </p>
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <Label htmlFor="item-min" className="text-xs font-medium text-on-surface-variant ">
                                    Estoque mínimo
                                </Label>
                                <Input
                                    id="item-min"
                                    type="number"
                                    step="any"
                                    min="0"
                                    value={minimumQuantity}
                                    onChange={(e) => setMinimumQuantity(e.target.value)}
                                    placeholder="0"
                                    className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                />
                                <p className="text-[11px] text-on-surface-variant/80">
                                    0 desabilita alertas críticos
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="item-cost" className="text-xs font-medium text-on-surface-variant ">
                                    Custo médio (R$)
                                </Label>
                                <Input
                                    id="item-cost"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={averageUnitCost}
                                    onChange={(e) => setAverageUnitCost(e.target.value)}
                                    placeholder="0.00"
                                    className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                />
                            </div>
                        </div>

                        {/* Observações / Especificações */}
                        <div className="space-y-1.5">
                            <Label htmlFor="item-notes" className="text-xs font-medium text-on-surface-variant ">
                                Observações / especificações
                            </Label>
                            <textarea
                                id="item-notes"
                                rows={3}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Fabricante, especificações técnicas, bitola ou norma aplicável..."
                                className="w-full rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm p-3 focus:outline-none focus:ring-1 focus:ring-primary-container resize-none"
                            />
                        </div>
                    </div>

                    <SheetFooter className="border-t border-border-subtle/60 pt-4 flex sm:justify-between items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                            className="text-on-surface-variant hover:text-on-surface"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="sunrise"
                            disabled={loading || optimizingImage}
                            className="gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{loading ? 'Salvando...' : itemToEdit ? 'Atualizar Insumo' : 'Salvar Insumo'}</span>
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
