import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
} from '@/components/ui/sheet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sun, Zap, FileText, Download, CheckCircle, AlertCircle } from 'lucide-react';

interface ProposalSimulatorSheetProps {
    leadName?: string;
    initialConsumptionKwh?: number;
    trigger?: React.ReactNode;
    onProposalSaved?: (proposal: Record<string, unknown>) => void;
}

export function ProposalSimulatorSheet({
    leadName = 'Cliente Potencial',
    initialConsumptionKwh = 1200,
    trigger,
    onProposalSaved,
}: ProposalSimulatorSheetProps) {
    const [open, setOpen] = useState(false);
    const [clientName, setClientName] = useState(leadName);
    const [consumptionKwh, setConsumptionKwh] = useState<number>(initialConsumptionKwh);
    const [sunPeakHours, setSunPeakHours] = useState<number>(4.5);
    const [performanceRatio, setPerformanceRatio] = useState<number>(0.78);
    const [moduleBrand, setModuleBrand] = useState('Canadian Solar 550W');
    const [inverterBrand, setInverterBrand] = useState('Growatt 10kW');
    const [inverterType, setInverterType] = useState('string');
    const [optionName, setOptionName] = useState('Opção A - Inversor String');
    const [totalAmount, setTotalAmount] = useState<number>(45000);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [pdfDownloaded, setPdfDownloaded] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Dimensionamento em tempo real
    const sizing = useMemo(() => {
        if (!consumptionKwh || consumptionKwh <= 0) {
            return { recommendedKwp: 0, estimatedGenerationKwh: 0, isValid: false };
        }
        const dailyKwh = consumptionKwh / 30.0;
        const kwp = dailyKwh / (sunPeakHours * performanceRatio);
        const estimatedMonthly = kwp * sunPeakHours * 30.0 * performanceRatio;

        return {
            recommendedKwp: parseFloat(kwp.toFixed(2)),
            estimatedGenerationKwh: Math.round(estimatedMonthly),
            isValid: true,
        };
    }, [consumptionKwh, sunPeakHours, performanceRatio]);

    const handleGeneratePdf = () => {
        if (!sizing.isValid) {
            setErrorMessage('Informe um consumo médio mensal válido maior que zero.');
            return;
        }

        setIsGeneratingPdf(true);
        setErrorMessage(null);

        setTimeout(() => {
            setIsGeneratingPdf(false);
            setPdfDownloaded(true);

            // Simula download de PDF gerado
            const blob = new Blob(
                [`%PDF-1.4 Proposta Comercial EPC Solar - ${clientName} - ${sizing.recommendedKwp} kWp`],
                { type: 'application/pdf' }
            );
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `proposta_solar_${clientName.toLowerCase().replace(/\s+/g, '_')}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        }, 600);
    };

    const handleSave = () => {
        if (!sizing.isValid) {
            setErrorMessage('Consumo inválido para geração de proposta.');
            return;
        }

        const proposal = {
            client_name: clientName,
            option_name: optionName,
            consumption_kwh: consumptionKwh,
            system_kwp: sizing.recommendedKwp,
            estimated_generation_kwh: sizing.estimatedGenerationKwh,
            module_brand: moduleBrand,
            inverter_brand: inverterBrand,
            inverter_type: inverterType,
            total_amount: totalAmount,
            status: 'Em Analise',
        };

        if (onProposalSaved) {
            onProposalSaved(proposal);
        }
        setOpen(false);
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                {trigger || (
                    <Button variant="default" className="gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold shadow-sm">
                        <Sun className="h-4 w-4" />
                        Simulador de Proposta
                    </Button>
                )}
            </SheetTrigger>

            <SheetContent className="sm:max-w-xl overflow-y-auto bg-surface-container-high border-border-glass text-on-surface">
                <SheetHeader className="pb-4 border-b border-border-subtle">
                    <div className="flex items-center gap-2">
                        <div className="size-8 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center border border-primary/30">
                            <Sun className="size-4 text-primary" />
                        </div>
                        <SheetTitle className="text-xl font-headline font-normal text-on-surface">Simulador de Dimensionamento e Proposta</SheetTitle>
                    </div>
                    <SheetDescription className="text-xs text-on-surface-variant font-light">
                        Calcule a potência preliminar em kWp e gere a proposta comercial corporativa em PDF.
                    </SheetDescription>
                </SheetHeader>

                <div className="py-6 space-y-6">
                    {/* Alerta de erro */}
                    {errorMessage && (
                        <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg flex items-center gap-2">
                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Dados do Cliente e Consumo */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-foreground tracking-wide uppercase">Parâmetros de Entrada</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="clientName">Nome do Cliente / Fazenda</Label>
                                <Input
                                    id="clientName"
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    placeholder="Ex: Usina Fazenda Esperança"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="consumption">Consumo Médio (kWh/mês)</Label>
                                <Input
                                    id="consumption"
                                    type="number"
                                    min="1"
                                    value={consumptionKwh || ''}
                                    onChange={(e) => setConsumptionKwh(parseFloat(e.target.value) || 0)}
                                    placeholder="Ex: 1200"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="sunPeak">Horas de Sol Pico (HSP)</Label>
                                <Input
                                    id="sunPeak"
                                    type="number"
                                    step="0.1"
                                    value={sunPeakHours}
                                    onChange={(e) => setSunPeakHours(parseFloat(e.target.value) || 4.5)}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="performance">Performance Ratio (PR)</Label>
                                <Input
                                    id="performance"
                                    type="number"
                                    step="0.01"
                                    value={performanceRatio}
                                    onChange={(e) => setPerformanceRatio(parseFloat(e.target.value) || 0.78)}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Card de Dimensionamento em Tempo Real */}
                    <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
                        <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <Zap className="h-4 w-4 text-amber-500" />
                                    Dimensionamento Estimado
                                </CardTitle>
                                <Badge variant={sizing.isValid ? 'default' : 'destructive'} className="font-mono">
                                    {sizing.isValid ? 'Cálculo Ativo' : 'Aguardando Consumo'}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4 pt-2">
                            <div className="space-y-1">
                                <span className="text-xs text-muted-foreground">Potência Recomendada</span>
                                <div className="text-2xl font-bold tracking-tight text-foreground">
                                    {sizing.recommendedKwp} <span className="text-sm font-normal text-muted-foreground">kWp</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs text-muted-foreground">Geração Mensal Estimada</span>
                                <div className="text-2xl font-bold tracking-tight text-foreground">
                                    {sizing.estimatedGenerationKwh} <span className="text-sm font-normal text-muted-foreground">kWh/mês</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Especificações de Equipamentos */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-foreground tracking-wide uppercase">Opção Técnico-Comercial</h4>
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="optionName">Nome da Opção</Label>
                                <Input
                                    id="optionName"
                                    value={optionName}
                                    onChange={(e) => setOptionName(e.target.value)}
                                    placeholder="Ex: Opção A - Inversor Centralizado"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="moduleBrand">Marca do Módulo</Label>
                                    <Input
                                        id="moduleBrand"
                                        value={moduleBrand}
                                        onChange={(e) => setModuleBrand(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="inverterBrand">Marca do Inversor</Label>
                                    <Input
                                        id="inverterBrand"
                                        value={inverterBrand}
                                        onChange={(e) => setInverterBrand(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <Label htmlFor="inverterType">Topologia do Inversor</Label>
                                    <select
                                        id="inverterType"
                                        className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus:ring-1 focus:ring-ring"
                                        value={inverterType}
                                        onChange={(e) => setInverterType(e.target.value)}
                                    >
                                        <option value="string">Inversor String (Tradicional)</option>
                                        <option value="microinverter">Microinversores</option>
                                        <option value="central">Inversor Central</option>
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="totalAmount">Valor da Proposta (R$)</Label>
                                    <Input
                                        id="totalAmount"
                                        type="number"
                                        step="100"
                                        value={totalAmount}
                                        onChange={(e) => setTotalAmount(parseFloat(e.target.value) || 0)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <SheetFooter className="border-t border-border-subtle pt-4 flex flex-col sm:flex-row gap-3">
                    <Button
                        type="button"
                        variant="glass"
                        className="w-full sm:w-auto gap-2"
                        onClick={handleGeneratePdf}
                        disabled={isGeneratingPdf || !sizing.isValid}
                    >
                        {isGeneratingPdf ? (
                            <Zap className="h-4 w-4 animate-spin text-primary" />
                        ) : pdfDownloaded ? (
                            <CheckCircle className="h-4 w-4 text-tertiary" />
                        ) : (
                            <Download className="h-4 w-4 text-secondary" />
                        )}
                        {pdfDownloaded ? 'Baixar Novamente (PDF)' : 'Exportar PDF'}
                    </Button>

                    <Button
                        type="button"
                        variant="sunrise"
                        className="w-full sm:w-auto"
                        onClick={handleSave}
                        disabled={!sizing.isValid}
                    >
                        Salvar Proposta
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}

export default ProposalSimulatorSheet;
