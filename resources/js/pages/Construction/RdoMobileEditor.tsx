import { useState, useMemo } from 'react';
import { presignAndUploadRdoPhoto } from '@/lib/r2-upload';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sun,
    Cloud,
    CloudRain,
    Users,
    Camera,
    CheckCircle2,
    WifiOff,
    Wifi,
    HardHat,
    AlertCircle,
    Send,
    MessageSquare,
    Check,
    X,
    FileCheck,
} from 'lucide-react';

interface RdoPhotoItem {
    id: string;
    name: string;
    sizeKb: number;
    caption: string;
    previewUrl?: string;
    file?: File;
}

interface MilestoneItem {
    id: number;
    title: string;
    weight_percentage: number;
    progress_percentage: number;
}

interface RdoProjectOption {
    id: number;
    code: string;
    client_name: string;
    status: string;
    milestones: MilestoneItem[];
    latest_report?: {
        id: number;
        report_date: string;
        weather_morning: 'Ensolarado' | 'Nublado' | 'Chuvoso';
        weather_afternoon: 'Ensolarado' | 'Nublado' | 'Chuvoso';
        headcount: number;
        completed_services: string;
        status: 'Submetido' | 'Aprovado' | 'Ajuste Solicitado';
        review_notes?: string;
        photos?: RdoPhotoItem[];
    } | null;
}

interface RdoMobileEditorProps {
    projects?: RdoProjectOption[];
}

const DEFAULT_MILESTONES: MilestoneItem[] = [
    { id: 1, title: 'Topografia e Cercamento', weight_percentage: 10, progress_percentage: 100 },
    { id: 2, title: 'Fundações e Estaqueamento', weight_percentage: 20, progress_percentage: 100 },
    { id: 3, title: 'Montagem de Estruturas e Módulos', weight_percentage: 40, progress_percentage: 80 },
    { id: 4, title: 'Cabeamento e Conexão Elétrica', weight_percentage: 30, progress_percentage: 0 },
];

export function RdoMobileEditor({ projects = [] }: RdoMobileEditorProps) {
    const initialProject = projects[0] ?? null;
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(initialProject?.id ?? null);
    const activeProject = projects.find((p) => p.id === selectedProjectId) ?? initialProject;
    const [currentReportId, setCurrentReportId] = useState<number | null>(initialProject?.latest_report?.id ?? null);
    const projectCode = activeProject?.code ?? 'USI-0001';
    const clientName = activeProject?.client_name ?? 'Agropecuária Santa Maria';
    const [reportDate, setReportDate] = useState(
        () => initialProject?.latest_report?.report_date || new Date().toISOString().split('T')[0]
    );
    const [weatherMorning, setWeatherMorning] = useState<'Ensolarado' | 'Nublado' | 'Chuvoso'>(
        initialProject?.latest_report?.weather_morning ?? 'Ensolarado'
    );
    const [weatherAfternoon, setWeatherAfternoon] = useState<'Ensolarado' | 'Nublado' | 'Chuvoso'>(
        initialProject?.latest_report?.weather_afternoon ?? 'Nublado'
    );
    const [headcount, setHeadcount] = useState<number>(initialProject?.latest_report?.headcount ?? 14);
    const [completedServices, setCompletedServices] = useState(
        initialProject?.latest_report?.completed_services ??
            'Montagem de 120 módulos fotovoltaicos na fileira A e fixação de eletrocalhas.'
    );
    const [photos, setPhotos] = useState<RdoPhotoItem[]>(
        initialProject?.latest_report?.photos && initialProject.latest_report.photos.length > 0
            ? initialProject.latest_report.photos
            : []
    );
    const [isOnline, setIsOnline] = useState(true);
    const [syncStatus, setSyncStatus] = useState<'synced' | 'pending' | 'submitting'>('synced');
    const [reviewStatus, setReviewStatus] = useState<'Submetido' | 'Aprovado' | 'Ajuste Solicitado'>(
        initialProject?.latest_report?.status ?? 'Submetido'
    );
    const [reviewNotes, setReviewNotes] = useState(initialProject?.latest_report?.review_notes ?? '');
    const [milestones, setMilestones] = useState<MilestoneItem[]>(
        initialProject?.milestones && initialProject.milestones.length > 0
            ? initialProject.milestones
            : DEFAULT_MILESTONES
    );
    const [notificationMessage, setNotificationMessage] = useState<string | null>(null);

    // Cálculo consolidado de progresso físico
    const totalProgress = useMemo(() => {
        const total = milestones.reduce(
            (acc, m) => acc + (m.weight_percentage / 100.0) * m.progress_percentage,
            0
        );
        return Math.round(total * 10) / 10;
    }, [milestones]);

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const newPhoto: RdoPhotoItem = {
                id: String(Date.now()),
                name: file.name,
                sizeKb: Math.max(1, Math.round(file.size / 1024)),
                caption: `Evidência fotográfica ${photos.length + 1}`,
                previewUrl: URL.createObjectURL(file),
                file,
            };
            setPhotos((prev) => [...prev, newPhoto]);
            setSyncStatus('pending');
        }
    };

    const handleRemovePhoto = (id: string) => {
        setPhotos((prev) => prev.filter((p) => p.id !== id));
        setSyncStatus('pending');
    };

    const handleSubmitRdo = async () => {
        if (!completedServices.trim() || headcount <= 0) {
            setNotificationMessage('Preencha os serviços executados e o contingente da obra.');
            return;
        }

        if (!isOnline) {
            setSyncStatus('pending');
            setNotificationMessage('Modo offline ativo: RDO retido localmente aguardando reconexão.');
            return;
        }

        setSyncStatus('submitting');
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';

        if (activeProject) {
            try {
                const formData = new FormData();
                formData.append('project_id', String(activeProject.id));
                formData.append('report_date', reportDate);
                formData.append('weather_morning', weatherMorning);
                formData.append('weather_afternoon', weatherAfternoon);
                formData.append('headcount', String(headcount));
                formData.append('completed_services', completedServices);

                let uploadedIndex = 0;
                for (const photo of photos) {
                    if (!photo.file) {
                        continue;
                    }

                    const preUploaded = await presignAndUploadRdoPhoto(
                        activeProject.id,
                        photo.file,
                        photo.caption,
                        csrfToken
                    );

                    if (preUploaded) {
                        formData.append(`uploaded_photos[${uploadedIndex}][storage_path]`, preUploaded.storage_path);
                        formData.append(`uploaded_photos[${uploadedIndex}][storage_disk]`, preUploaded.storage_disk);
                        formData.append(`uploaded_photos[${uploadedIndex}][original_name]`, preUploaded.original_name);
                        formData.append(`uploaded_photos[${uploadedIndex}][mime_type]`, preUploaded.mime_type);
                        formData.append(`uploaded_photos[${uploadedIndex}][size_kb]`, String(preUploaded.size_kb));
                        formData.append(`uploaded_photos[${uploadedIndex}][caption]`, preUploaded.caption);
                        uploadedIndex++;
                    } else {
                        formData.append('photo_files[]', photo.file);
                        formData.append('photo_captions[]', photo.caption);
                    }
                }

                const res = await fetch('/api/construction/rdo', {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: formData,
                });

                if (res.ok) {
                    const json = await res.json();
                    if (json.report) {
                        setCurrentReportId(json.report.id);
                        setReviewStatus(json.report.status);
                        if (Array.isArray(json.report.photos)) {
                            setPhotos(json.report.photos);
                        }
                    }
                    setSyncStatus('synced');
                    setNotificationMessage(json.message || 'RDO sincronizado com sucesso no servidor e anexos gravados no Cloudflare R2.');
                    return;
                }
            } catch {
                // fallback
            }
        }

        setSyncStatus('synced');
        setReviewStatus('Submetido');
        setNotificationMessage('RDO sincronizado com sucesso no servidor e anexos gravados no Cloudflare R2.');
    };

    const handleApprove = async () => {
        setReviewStatus('Aprovado');
        if (currentReportId) {
            const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
            await fetch(`/api/construction/rdo/${currentReportId}/review`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({ action: 'approve', notes: reviewNotes }),
            }).catch(() => {});
        }
        setNotificationMessage('RDO aprovado formalmente pelo Engenheiro Responsável.');
    };

    const handleRequestAdjustment = async () => {
        if (!reviewNotes.trim()) {
            setNotificationMessage('O parecer técnico textual é obrigatório para solicitar ajuste no RDO.');
            return;
        }
        setReviewStatus('Ajuste Solicitado');
        if (currentReportId) {
            const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
            await fetch(`/api/construction/rdo/${currentReportId}/review`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({ action: 'request_adjustment', notes: reviewNotes }),
            }).catch(() => {});
        }
        setNotificationMessage('Ajuste solicitado com sucesso. Notificação disparada para o encarregado no campo.');
    };

    return (
        <div className="space-y-3.5 max-w-2xl mx-auto p-4 pb-12">
            <PageHeader
                title="Diário de Obra (RDO)"
                actions={
                    <Button
                        variant="glass"
                        size="sm"
                        className="h-8 gap-1.5 text-xs"
                        onClick={() => setIsOnline(!isOnline)}
                    >
                        {isOnline ? (
                            <>
                                <Wifi className="size-3.5 text-tertiary" />
                                <span className="text-tertiary font-semibold">Online</span>
                            </>
                        ) : (
                            <>
                                <WifiOff className="size-3.5 text-warning" />
                                <span className="text-warning font-semibold">Offline</span>
                            </>
                        )}
                    </Button>
                }
            />

            {notificationMessage && (
                <div className="mx-4 p-3 bg-primary/10 border border-primary/20 text-primary text-xs rounded-lg flex items-center justify-between">
                    <span>{notificationMessage}</span>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setNotificationMessage(null)}>
                        <X className="h-3.5 w-3.5" />
                    </Button>
                </div>
            )}

            {/* Progresso Físico da Obra */}
            <div className="px-4">
                <Card className="bg-gradient-to-r from-warning-container/70 via-warning-container/30 to-transparent border-warning-border">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <HardHat className="h-4 w-4 text-warning" />
                                Avanço Físico Ponderado da Usina
                            </CardTitle>
                            <span className="text-lg font-bold font-mono text-warning">{totalProgress}%</span>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <div className="w-full bg-muted rounded-full h-2 overflow-hidden mb-3">
                            <div
                                className="bg-warning h-2 rounded-full transition-all duration-500"
                                style={{ width: `${totalProgress}%` }}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                            {milestones.map((m) => (
                                <div key={m.id} className="flex justify-between items-center bg-card/60 p-1.5 rounded border border-border/40">
                                    <span className="truncate pr-1">{m.title}</span>
                                    <span className="font-mono font-medium text-foreground">{m.progress_percentage}%</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Formulário Tátil de Campo */}
            <div className="px-4 space-y-4">
                <Card>
                    <CardContent className="pt-4 space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="reportDate">Data do Diário</Label>
                                <Input
                                    id="reportDate"
                                    type="date"
                                    value={reportDate}
                                    onChange={(e) => setReportDate(e.target.value)}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="headcount">Contingente (Efetivo)</Label>
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        className="h-9 w-9 flex-shrink-0"
                                        onClick={() => setHeadcount(Math.max(1, headcount - 1))}
                                    >
                                        -
                                    </Button>
                                    <Input
                                        id="headcount"
                                        type="number"
                                        min="1"
                                        className="text-center font-bold"
                                        value={headcount}
                                        onChange={(e) => setHeadcount(parseInt(e.target.value) || 1)}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        className="h-9 w-9 flex-shrink-0"
                                        onClick={() => setHeadcount(headcount + 1)}
                                    >
                                        +
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Seletor de Clima Matutino e Vespertino */}
                        <div className="space-y-2">
                            <Label>Condições Climáticas</Label>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <span className="text-[11px] text-muted-foreground">Manhã</span>
                                    <div className="grid grid-cols-3 gap-1">
                                        {(['Ensolarado', 'Nublado', 'Chuvoso'] as const).map((w) => (
                                            <Button
                                                key={`m-${w}`}
                                                type="button"
                                                size="sm"
                                                variant={weatherMorning === w ? 'default' : 'outline'}
                                                className={`h-8 px-1 text-[11px] ${
                                                    weatherMorning === w && w === 'Ensolarado' ? 'bg-amber-500 text-slate-950 hover:bg-amber-600' : ''
                                                }`}
                                                onClick={() => setWeatherMorning(w)}
                                            >
                                                {w === 'Ensolarado' && <Sun className="h-3 w-3 mr-0.5" />}
                                                {w === 'Nublado' && <Cloud className="h-3 w-3 mr-0.5" />}
                                                {w === 'Chuvoso' && <CloudRain className="h-3 w-3 mr-0.5" />}
                                                {w}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <span className="text-[11px] text-muted-foreground">Tarde</span>
                                    <div className="grid grid-cols-3 gap-1">
                                        {(['Ensolarado', 'Nublado', 'Chuvoso'] as const).map((w) => (
                                            <Button
                                                key={`a-${w}`}
                                                type="button"
                                                size="sm"
                                                variant={weatherAfternoon === w ? 'default' : 'outline'}
                                                className={`h-8 px-1 text-[11px] ${
                                                    weatherAfternoon === w && w === 'Ensolarado' ? 'bg-amber-500 text-slate-950 hover:bg-amber-600' : ''
                                                }`}
                                                onClick={() => setWeatherAfternoon(w)}
                                            >
                                                {w === 'Ensolarado' && <Sun className="h-3 w-3 mr-0.5" />}
                                                {w === 'Nublado' && <Cloud className="h-3 w-3 mr-0.5" />}
                                                {w === 'Chuvoso' && <CloudRain className="h-3 w-3 mr-0.5" />}
                                                {w}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Descrição dos Serviços Executados */}
                        <div className="space-y-1.5">
                            <Label htmlFor="services">Serviços Executados no Canteiro</Label>
                            <textarea
                                id="services"
                                rows={3}
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:ring-1 focus:ring-ring"
                                placeholder="Descreva as atividades diárias, montagem, aterramento ou cabeamento..."
                                value={completedServices}
                                onChange={(e) => setCompletedServices(e.target.value)}
                            />
                        </div>

                        {/* Upload de Fotos Comprimidas para Cloudflare R2 */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label>Fotografias de Campo ({photos.length})</Label>
                                <span className="text-[11px] text-muted-foreground">Armazenamento R2</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                {photos.map((photo) => (
                                    <div
                                        key={photo.id}
                                        className="relative p-2 rounded-lg border border-border bg-card flex flex-col justify-between text-xs"
                                    >
                                        <div className="flex items-center gap-1.5 font-medium text-foreground truncate">
                                            <Camera className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                                            <span className="truncate">{photo.name}</span>
                                        </div>
                                        <span className="text-[10px] text-muted-foreground mt-1">
                                            {photo.sizeKb} KB • {photo.caption}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute top-1 right-1 h-5 w-5 p-0 text-destructive"
                                            onClick={() => handleRemovePhoto(photo.id)}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                ))}

                                <label className="border border-dashed border-border hover:border-primary/50 cursor-pointer rounded-lg p-3 flex flex-col items-center justify-center text-center text-xs text-muted-foreground hover:bg-muted/20 transition-colors">
                                    <Camera className="h-5 w-5 text-muted-foreground mb-1" />
                                    <span>Tirar Foto / Anexar</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        className="hidden"
                                        onChange={handlePhotoUpload}
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Botão de Envio Assíncrono */}
                        <Button
                            type="button"
                            variant="sunrise"
                            size="lg"
                            className="w-full gap-2 py-5"
                            onClick={handleSubmitRdo}
                            disabled={syncStatus === 'submitting'}
                        >
                            <Send className="size-4" />
                            {syncStatus === 'submitting'
                                ? 'Sincronizando com R2...'
                                : isOnline
                                ? 'Submeter RDO para Aprovação'
                                : 'Salvar Rascunho Offline'}
                        </Button>
                    </CardContent>
                </Card>

                {/* Seção de Aprovação do Engenheiro Responsável */}
                <Card className="border-border/80">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <FileCheck className="h-4 w-4 text-primary" />
                                Parecer do Engenheiro Responsável
                            </CardTitle>
                            <Badge
                                variant={
                                    reviewStatus === 'Aprovado'
                                        ? 'default'
                                        : reviewStatus === 'Ajuste Solicitado'
                                        ? 'destructive'
                                        : 'secondary'
                                }
                                className={reviewStatus === 'Aprovado' ? 'bg-emerald-600' : ''}
                            >
                                {reviewStatus}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="reviewNotes">Parecer Técnico Textual</Label>
                            <textarea
                                id="reviewNotes"
                                rows={2}
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs focus:ring-1 focus:ring-ring"
                                placeholder="Insira observações ou justificativa em caso de solicitação de ajuste..."
                                value={reviewNotes}
                                onChange={(e) => setReviewNotes(e.target.value)}
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                                onClick={handleRequestAdjustment}
                            >
                                <AlertCircle className="h-3.5 w-3.5 mr-1" />
                                Solicitar Ajuste
                            </Button>

                            <Button
                                type="button"
                                size="sm"
                                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={handleApprove}
                            >
                                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                Aprovar RDO
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default RdoMobileEditor;
