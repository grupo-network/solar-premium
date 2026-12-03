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
    Wrench,
    CheckCircle2,
    AlertCircle,
    Upload,
    Trash2,
    Image as ImageIcon,
    Camera,
    Loader2,
    X,
} from 'lucide-react';

export interface ToolFormData {
    id?: number;
    name: string;
    category: string;
    serial_number?: string;
    status?: 'available' | 'in_field' | 'maintenance';
    notes?: string;
    thumbnail_url?: string | null;
    thumbnail_source_url?: string | null;
    imageFile?: File | null;
    removeImage?: boolean;
}

interface ToolSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    toolToEdit?: ToolFormData | null;
    onSave: (data: ToolFormData) => Promise<boolean | void>;
}

const TOOL_CATEGORIES = [
    'Ferramentas Manuais',
    'Instrumentos de Medição',
    'Equipamentos Elétricos',
    'Ferramentas a Bateria',
    'EPI e Segurança',
    'Cabos e Acessórios',
    'Outros',
];

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export function ToolSheet({
    open,
    onOpenChange,
    toolToEdit,
    onSave,
}: ToolSheetProps) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState(TOOL_CATEGORIES[0]);
    const [serialNumber, setSerialNumber] = useState('');
    const [status, setStatus] = useState<'available' | 'in_field' | 'maintenance'>('available');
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

        if (toolToEdit) {
            setName(toolToEdit.name || '');
            setCategory(toolToEdit.category || TOOL_CATEGORIES[0]);
            setSerialNumber(toolToEdit.serial_number || '');
            setStatus(toolToEdit.status || 'available');
            setNotes(toolToEdit.notes || '');
        } else {
            setName('');
            setCategory(TOOL_CATEGORIES[0]);
            setSerialNumber('');
            setStatus('available');
            setNotes('');
        }
        setImageFile(null);
        setRemoveImage(false);
        setPreviewLoadError(false);
        setErrorMessage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (cameraInputRef.current) {
            cameraInputRef.current.value = '';
        }
    }, [toolToEdit, open, stopWebcam]);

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
                const capturedFile = new File([blob], `foto-ferramenta-${Date.now()}.jpg`, {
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
        (!removeImage ? toolToEdit?.thumbnail_url ?? null : null);

    useEffect(() => {
        setPreviewLoadError(false);
    }, [activePreviewUrl]);

    const hasVisiblePreview = Boolean(activePreviewUrl) && !previewLoadError;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!name.trim()) {
            setErrorMessage('O nome da ferramenta é obrigatório.');
            return;
        }

        setLoading(true);
        try {
            await onSave({
                id: toolToEdit?.id,
                name: name.trim(),
                category,
                serial_number: serialNumber.trim() || undefined,
                status,
                notes: notes.trim() || undefined,
                imageFile,
                removeImage,
            });
            onOpenChange(false);
        } catch (err: unknown) {
            if (err instanceof Error) {
                setErrorMessage(err.message);
            } else {
                setErrorMessage('Ocorreu um erro ao salvar o registro da ferramenta.');
            }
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
                                <Wrench className="w-4 h-4" />
                            </div>
                            <SheetTitle className="font-headline text-xl text-on-surface">
                                {toolToEdit ? 'Editar Ferramenta' : 'Nova Ferramenta'}
                            </SheetTitle>
                        </div>
                        <SheetDescription className="text-on-surface-variant text-sm font-sans">
                            Cadastre ferramentas, alicates e instrumentos técnicos sob controle de custódia.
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
                        {/* Foto / Thumbnail da Ferramenta */}
                        <div className="space-y-2">
                            <Label className="text-xs font-medium text-on-surface-variant">
                                Foto da ferramenta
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
                                                alt="Pré-visualização da ferramenta"
                                                onError={() => setPreviewLoadError(true)}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <ImageIcon className="w-7 h-7 text-on-surface-variant/35" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0 space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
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

                        {/* Nome da Ferramenta */}
                        <div className="space-y-1.5">
                            <Label htmlFor="toolName" className="text-xs font-medium text-on-surface-variant">
                                Nome / identificação <span className="text-warning">*</span>
                            </Label>
                            <Input
                                id="toolName"
                                placeholder="Ex: Alicate Crimpador MC4 2.5-6.0mm"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="bg-surface-container-low border-border-subtle text-on-surface"
                                required
                            />
                        </div>

                        {/* Categoria e Número de Série */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="toolCategory" className="text-xs font-medium text-on-surface-variant">
                                    Categoria <span className="text-warning">*</span>
                                </Label>
                                <select
                                    id="toolCategory"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm px-3 focus:outline-none focus:ring-1 focus:ring-primary-container"
                                >
                                    {TOOL_CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat} className="bg-surface-container-high text-on-surface">
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="serialNumber" className="text-xs font-medium text-on-surface-variant">
                                    Nº de série (opcional)
                                </Label>
                                <Input
                                    id="serialNumber"
                                    placeholder="Ex: SN-987214"
                                    value={serialNumber}
                                    onChange={(e) => setSerialNumber(e.target.value)}
                                    className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                />
                            </div>
                        </div>

                        {/* Status (quando editando) */}
                        {toolToEdit && (
                            <div className="space-y-1.5">
                                <Label htmlFor="toolStatus" className="text-xs font-medium text-on-surface-variant">
                                    Estado operacional
                                </Label>
                                <select
                                    id="toolStatus"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as 'available' | 'in_field' | 'maintenance')}
                                    className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm px-3 focus:outline-none focus:ring-1 focus:ring-primary-container"
                                >
                                    <option value="available" className="bg-surface-container-high text-on-surface">
                                        Disponível (No Almoxarifado)
                                    </option>
                                    <option value="in_field" className="bg-surface-container-high text-on-surface">
                                        Em Campo (Emprestada via Termo)
                                    </option>
                                    <option value="maintenance" className="bg-surface-container-high text-on-surface">
                                        Em Manutenção (Avariada ou em Reparo)
                                    </option>
                                </select>
                            </div>
                        )}

                        {/* Observações / Descrição Técnica */}
                        <div className="space-y-1.5">
                            <Label htmlFor="notes" className="text-xs font-medium text-on-surface-variant">
                                Observações do ativo
                            </Label>
                            <textarea
                                id="notes"
                                rows={3}
                                placeholder="Fabricante, especificações técnicas, maleta ou pontas inclusas..."
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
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
                            <span>{loading ? 'Salvando...' : toolToEdit ? 'Atualizar ferramenta' : 'Salvar ferramenta'}</span>
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
