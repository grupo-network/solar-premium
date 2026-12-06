import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
    FileSpreadsheet,
    Upload,
    Download,
    CheckCircle2,
    AlertCircle,
    FileText,
    Image as ImageIcon,
    Link2,
    Warehouse,
    Truck,
} from 'lucide-react';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { formatDecimal } from '@/lib/format';
import type { InventoryLocation } from './InventoryDataGrid';

interface ParsedImportRow {
    description: string;
    category: string;
    unit: string;
    current_quantity: number;
    minimum_quantity: number;
    average_unit_cost: number;
    notes?: string;
    hasNotesColumn: boolean;
    image_url?: string;
    isValid: boolean;
    error?: string;
}

export interface InventoryImportBatchRow {
    description: string;
    category: string;
    unit: string;
    current_quantity: number;
    minimum_quantity: number;
    average_unit_cost: number;
    notes?: string;
    image_url?: string;
}

interface InventoryImportModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaultLocation?: InventoryLocation;
    onImportBatch: (rows: InventoryImportBatchRow[], location: InventoryLocation) => Promise<number | void>;
}

const SAMPLE_CSV = `description;category;unit;current_quantity;minimum_quantity;average_unit_cost;notes;image_url
Cabo Solar 6mm Preto 1.8kV;Cabos e Condutores;m;450;100;4.50;Cobre estanhado com proteção UV;
Disjuntor DC 32A 1000V;Disjuntores e Proteção;un;12;20;55.00;Curva C, trilho DIN;
Conector MC4 Par Stäubli;Conectores e Terminais;un;80;50;3.80;Original IP68 para cabo 4-6mm²;
Estrutura Fixação Telha Colonial;Estruturas de Fixação;un;35;15;180.00;Liga 6005-T6 com parafusos inox;`;

function normalizeHeader(raw: string): string {
    return raw
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function parseLocalizedNumber(raw: string | undefined): number {
    if (!raw) {
        return 0;
    }

    const cleaned = raw.trim();
    if (!cleaned) {
        return 0;
    }

    if (cleaned.includes('.') && cleaned.includes(',')) {
        return parseFloat(cleaned.replace(/\./g, '').replace(',', '.'));
    }

    return parseFloat(cleaned.replace(',', '.'));
}

function splitCsvLine(line: string, delimiter: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
            continue;
        }

        if (char === delimiter && !inQuotes) {
            result.push(current.trim());
            current = '';
            continue;
        }

        current += char;
    }

    result.push(current.trim());

    return result.map((col) => col.replace(/^["']|["']$/g, '').trim());
}

export function InventoryImportModal({
    open,
    onOpenChange,
    defaultLocation = 'internal',
    onImportBatch,
}: InventoryImportModalProps) {
    const [targetLocation, setTargetLocation] = useState<InventoryLocation>(defaultLocation);
    const [rawText, setRawText] = useState(SAMPLE_CSV);
    const [parsedRows, setParsedRows] = useState<ParsedImportRow[]>([]);
    const [hasParsed, setHasParsed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setTargetLocation(defaultLocation);
        }
    }, [open, defaultLocation]);

    const parseCsvText = (text: string) => {
        setErrorMessage(null);
        const lines = text
            .replace(/^\uFEFF/, '')
            .trim()
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
        if (lines.length < 2) {
            setErrorMessage('O arquivo deve conter ao menos a linha de cabeçalho e uma linha de dados.');
            return;
        }

        const delimiter = lines[0].includes(';') ? ';' : ',';
        const headers = splitCsvLine(lines[0], delimiter).map(normalizeHeader);

        const descIdx = headers.findIndex((h) => h.includes('desc') || h.includes('nome'));
        const catIdx = headers.findIndex((h) => h.includes('cat'));
        const unitIdx = headers.findIndex((h) => h.includes('unid') || h.includes('unit'));
        const currentQtyIdx = headers.findIndex(
            (h) =>
                !h.includes('min') &&
                (h.includes('saldo') ||
                    h.includes('current') ||
                    h.includes('atual') ||
                    h.includes('qtd') ||
                    h.includes('quant') ||
                    h.includes('estoque'))
        );
        const minIdx = headers.findIndex((h) => h.includes('min'));
        const costIdx = headers.findIndex((h) => h.includes('cust') || h.includes('preco') || h.includes('cost'));
        const notesIdx = headers.findIndex(
            (h) =>
                h.includes('obs') ||
                h.includes('note') ||
                h.includes('nota') ||
                h.includes('detalh') ||
                h.includes('especific')
        );
        const imageIdx = headers.findIndex(
            (h) =>
                h.includes('image') ||
                h.includes('imagem') ||
                h.includes('foto') ||
                h.includes('thumb') ||
                h.includes('url') ||
                h.includes('link')
        );

        const rows: ParsedImportRow[] = [];

        for (let i = 1; i < lines.length; i++) {
            const cols = splitCsvLine(lines[i], delimiter);
            const description = descIdx >= 0 ? cols[descIdx] : cols[0];
            const category = catIdx >= 0 && cols[catIdx] ? cols[catIdx] : 'Geral';
            const unit = unitIdx >= 0 && cols[unitIdx] ? cols[unitIdx].toLowerCase() : 'un';
            const currentQty = currentQtyIdx >= 0 ? parseLocalizedNumber(cols[currentQtyIdx]) : 0;
            const minQty = minIdx >= 0 ? parseLocalizedNumber(cols[minIdx]) : 0;
            const cost = costIdx >= 0 ? parseLocalizedNumber(cols[costIdx]) : 0;
            const notes = notesIdx >= 0 && cols[notesIdx] ? cols[notesIdx].trim() : '';
            const imageUrl = imageIdx >= 0 && cols[imageIdx] ? cols[imageIdx].trim() : '';

            const safeCurrentQty = isNaN(currentQty) ? 0 : currentQty;
            const safeMinQty = isNaN(minQty) ? 0 : minQty;
            const safeCost = isNaN(cost) ? 0 : cost;
            const hasInvalidImageUrl = Boolean(imageUrl) && !/^https?:\/\/.+/i.test(imageUrl);

            const error = !description
                ? 'Descrição ausente'
                : safeCurrentQty < 0
                ? 'Saldo negativo'
                : safeMinQty < 0
                ? 'Mínimo negativo'
                : safeCost < 0
                ? 'Custo negativo'
                : hasInvalidImageUrl
                ? 'Link de imagem inválido'
                : undefined;

            rows.push({
                description: description || '',
                category: category || 'Geral',
                unit: unit || 'un',
                current_quantity: safeCurrentQty,
                minimum_quantity: safeMinQty,
                average_unit_cost: safeCost,
                notes: notes || undefined,
                hasNotesColumn: notesIdx >= 0,
                image_url: imageUrl || undefined,
                isValid: !error,
                error,
            });
        }

        setParsedRows(rows);
        setHasParsed(true);
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            setRawText(content);
            parseCsvText(content);
        };
        reader.readAsText(file);
    };

    const validRows = parsedRows.filter((r) => r.isValid);
    const hasImagesToProcess = validRows.some((r) => Boolean(r.image_url));

    const handleConfirmImport = async () => {
        const validItems: InventoryImportBatchRow[] = validRows.map((r) => ({
            description: r.description,
            category: r.category,
            unit: r.unit,
            current_quantity: r.current_quantity,
            minimum_quantity: r.minimum_quantity,
            average_unit_cost: r.average_unit_cost,
            ...(r.hasNotesColumn ? { notes: r.notes ?? '' } : {}),
            ...(r.image_url ? { image_url: r.image_url } : {}),
        }));

        if (validItems.length === 0) {
            setErrorMessage('Nenhum item válido para importação.');
            return;
        }

        setLoading(true);
        setErrorMessage(null);
        try {
            await onImportBatch(validItems, targetLocation);
            onOpenChange(false);
            setHasParsed(false);
        } catch (err: any) {
            setErrorMessage(err?.response?.data?.message || err?.message || 'Falha ao importar lote.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-4xl min-w-0 bg-surface-container-low border-border-subtle text-on-surface">
                <DialogHeader className="min-w-0">
                    <div className="flex items-center gap-2 pr-6">
                        <div className="w-9 h-9 shrink-0 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary-container border border-primary-container/30">
                            <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="font-headline text-lg text-on-surface">
                                Importação de insumos em lote
                            </DialogTitle>
                            <DialogDescription className="text-xs text-on-surface-variant">
                                Carregue uma planilha CSV com os insumos (incluindo opcionalmente as colunas <code className="font-mono text-primary-container">notes</code> para observações e <code className="font-mono text-primary-container">image_url</code> para o link da foto).
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {errorMessage && (
                    <div
                        role="alert"
                        className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-xs flex items-center gap-2 min-w-0"
                    >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle">
                    <span className="text-xs font-medium text-on-surface-variant">
                        Destino da importação
                    </span>
                    <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-surface-container-low border border-border-subtle">
                        <button
                            type="button"
                            onClick={() => setTargetLocation('internal')}
                            disabled={loading}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                                targetLocation === 'internal'
                                    ? 'bg-surface-container-high text-on-surface'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            <Warehouse className="w-3.5 h-3.5" />
                            <span>Almoxarifado interno</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setTargetLocation('external')}
                            disabled={loading}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                                targetLocation === 'external'
                                    ? 'bg-surface-container-high text-on-surface'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Equipe externa</span>
                        </button>
                    </div>
                </div>

                {!hasParsed ? (
                    <div className="space-y-4 py-2 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="text-xs font-medium text-on-surface-variant">
                                Arquivo de planilha (.CSV)
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                                <a
                                    href="/exemplo-importacao-insumos.csv"
                                    download="exemplo-importacao-insumos.csv"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface-container-lowest border border-border-subtle text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    Baixar modelo (.CSV)
                                </a>
                                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface-container border border-border-subtle text-xs font-medium text-primary-container hover:bg-surface-container-high transition-colors">
                                    <Upload className="w-3.5 h-3.5" />
                                    Escolher arquivo
                                    <input
                                        type="file"
                                        accept=".csv,text/csv,text/plain"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-on-surface-variant flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5 shrink-0" />
                                Ou cole dados no formato delimitado (ponto e vírgula ou vírgula):
                            </label>
                            <textarea
                                rows={7}
                                value={rawText}
                                onChange={(e) => setRawText(e.target.value)}
                                className="w-full font-mono text-[11px] rounded-md bg-surface-container-lowest border border-border-subtle p-3 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container"
                            />
                            <div className="space-y-1 text-[11px] text-on-surface-variant/80">
                                <p className="flex items-center gap-1.5">
                                    <FileText className="w-3.5 h-3.5 text-primary-container shrink-0" />
                                    <span>
                                        Colunas aceitas para observações: <code className="font-mono">notes</code>, <code className="font-mono">observacoes</code>, <code className="font-mono">observacao</code> ou <code className="font-mono">obs</code>.
                                    </span>
                                </p>
                                <p className="flex items-center gap-1.5">
                                    <Link2 className="w-3.5 h-3.5 text-primary-container shrink-0" />
                                    <span>
                                        Colunas aceitas para foto: <code className="font-mono">image_url</code>, <code className="font-mono">imagem</code>, <code className="font-mono">foto</code> ou <code className="font-mono">link</code> (links HTTP/HTTPS).
                                    </span>
                                </p>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="sunrise"
                            size="sm"
                            onClick={() => parseCsvText(rawText)}
                            className="w-full"
                        >
                            Processar e Pré-Visualizar linhas
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3 py-2 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs p-3 rounded-lg bg-surface-container-lowest border border-border-subtle">
                            <span className="text-on-surface-variant">
                                Total identificado: <strong className="text-on-surface">{parsedRows.length} linhas</strong>
                                {hasImagesToProcess && (
                                    <span className="ml-2 text-primary-container">
                                        · {validRows.filter((r) => Boolean(r.image_url)).length} com link de imagem
                                    </span>
                                )}
                            </span>
                            <div className="flex items-center gap-3">
                                <span className="text-tertiary flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> {validRows.length} válidos
                                </span>
                                {parsedRows.some((r) => !r.isValid) && (
                                    <span className="text-destructive flex items-center gap-1">
                                        <AlertCircle className="w-3.5 h-3.5" /> {parsedRows.filter((r) => !r.isValid).length} com erro
                                    </span>
                                )}
                            </div>
                        </div>

                        <div
                            tabIndex={0}
                            role="region"
                            aria-label="Pré-visualização dos insumos importados"
                            className="max-h-72 w-full overflow-auto rounded-lg border border-border-subtle bg-surface-container-lowest"
                        >
                            <table className="w-full caption-bottom text-xs text-left border-collapse">
                                <TableHeader className="sticky top-0 z-10 bg-surface-container-lowest">
                                    <TableRow className="border-border-subtle/50 hover:bg-transparent">
                                        <TableHead className="h-9 px-3 text-on-surface-variant text-center">Foto</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant">Descrição</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant">Categoria</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant text-center">Unid</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant text-right whitespace-nowrap">Saldo atual</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant text-right whitespace-nowrap">Est. mín</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant text-right whitespace-nowrap">Custo (R$)</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant">Observações</TableHead>
                                        <TableHead className="h-9 px-3 text-on-surface-variant text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {parsedRows.map((row, idx) => (
                                        <TableRow key={idx} className="border-border-subtle/30">
                                            <TableCell className="px-3 py-2 text-center">
                                                {row.image_url && /^https?:\/\/.+/i.test(row.image_url) ? (
                                                    <div
                                                        title={row.image_url}
                                                        className="size-8 mx-auto rounded-md overflow-hidden border border-border-subtle bg-surface-container flex items-center justify-center"
                                                    >
                                                        <img
                                                            src={row.image_url}
                                                            alt={row.description}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                                                            }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex size-8 items-center justify-center rounded-md border border-dashed border-border-subtle/50 text-on-surface-variant/40">
                                                        <ImageIcon className="w-3.5 h-3.5" />
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 max-w-[200px] truncate" title={row.description}>
                                                {row.description || '-'}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 text-on-surface-variant">
                                                {row.category}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 text-center font-mono ">
                                                {row.unit}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 text-right font-mono font-medium text-tertiary whitespace-nowrap">
                                                {row.current_quantity}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                {row.minimum_quantity}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 text-right font-mono whitespace-nowrap">
                                                {formatDecimal(row.average_unit_cost, 2)}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 max-w-[180px] truncate text-on-surface-variant" title={row.notes || ''}>
                                                {row.notes || '—'}
                                            </TableCell>
                                            <TableCell className="px-3 py-3 text-center whitespace-nowrap">
                                                {row.isValid ? (
                                                    <span className="text-[11px] text-tertiary font-medium">OK</span>
                                                ) : (
                                                    <span className="text-[11px] text-destructive font-medium">
                                                        {row.error}
                                                    </span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </table>
                        </div>
                    </div>
                )}

                <DialogFooter className="pt-3 border-t border-border-subtle/50 flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 min-w-0">
                    {hasParsed ? (
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => setHasParsed(false)}
                            disabled={loading}
                        >
                            Voltar ao editor
                        </Button>
                    ) : (
                        <div className="hidden sm:block" />
                    )}
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>
                        {hasParsed && (
                            <Button
                                type="button"
                                variant="sunrise"
                                size="sm"
                                onClick={handleConfirmImport}
                                disabled={loading || validRows.length === 0}
                            >
                                {loading
                                    ? hasImagesToProcess
                                        ? 'Importando e otimizando imagens...'
                                        : 'Importando...'
                                    : 'Efetivar Importação em Lote'}
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
