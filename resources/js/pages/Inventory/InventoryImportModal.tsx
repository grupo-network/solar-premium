import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileSpreadsheet, Upload, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface ParsedImportRow {
    code: string;
    description: string;
    category: string;
    unit: string;
    minimum_quantity: number;
    average_unit_cost: number;
    isValid: boolean;
    error?: string;
}

interface InventoryImportModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onImportBatch: (rows: any[]) => Promise<number | void>;
}

const SAMPLE_CSV = `code;description;category;unit;minimum_quantity;average_unit_cost
CAB-SOLAR-001;Cabo Solar 6mm Preto 1.8kV;Cabos e Condutores;m;100;4.50
DISJ-DC-32A;Disjuntor DC 32A 1000V;Disjuntores e Proteção;un;20;55.00
MC4-PAR-EVO;Conector MC4 Par Stäubli;Conectores e Terminais;un;50;3.80
ESTR-SOLAR-TELHA;Estrutura Fixação Telha Colonial;Estruturas de Fixação;un;15;180.00`;

export function InventoryImportModal({
    open,
    onOpenChange,
    onImportBatch,
}: InventoryImportModalProps) {
    const [rawText, setRawText] = useState(SAMPLE_CSV);
    const [parsedRows, setParsedRows] = useState<ParsedImportRow[]>([]);
    const [hasParsed, setHasParsed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const parseCsvText = (text: string) => {
        setErrorMessage(null);
        const lines = text.trim().split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length < 2) {
            setErrorMessage('O arquivo deve conter ao menos a linha de cabeçalho e uma linha de dados.');
            return;
        }

        const delimiter = lines[0].includes(';') ? ';' : ',';
        const headers = lines[0].split(delimiter).map((h) => h.trim().toLowerCase());

        const codeIdx = headers.findIndex((h) => h.includes('cod') || h.includes('sku'));
        const descIdx = headers.findIndex((h) => h.includes('desc') || h.includes('nome'));
        const catIdx = headers.findIndex((h) => h.includes('cat'));
        const unitIdx = headers.findIndex((h) => h.includes('unid') || h.includes('unit'));
        const minIdx = headers.findIndex((h) => h.includes('min'));
        const costIdx = headers.findIndex((h) => h.includes('cust') || h.includes('preco') || h.includes('cost'));

        const rows: ParsedImportRow[] = [];

        for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ''));
            const code = codeIdx >= 0 ? cols[codeIdx] : cols[0];
            const description = descIdx >= 0 ? cols[descIdx] : cols[1];
            const category = catIdx >= 0 && cols[catIdx] ? cols[catIdx] : 'Geral';
            const unit = unitIdx >= 0 && cols[unitIdx] ? cols[unitIdx].toLowerCase() : 'un';
            const minQty = minIdx >= 0 ? parseFloat(cols[minIdx].replace(',', '.')) : 0;
            const cost = costIdx >= 0 ? parseFloat(cols[costIdx].replace(',', '.')) : 0;

            const isValid = Boolean(code && description);
            rows.push({
                code: code || '',
                description: description || '',
                category: category || 'Geral',
                unit: unit || 'un',
                minimum_quantity: isNaN(minQty) ? 0 : minQty,
                average_unit_cost: isNaN(cost) ? 0 : cost,
                isValid,
                error: !code ? 'Código ausente' : !description ? 'Descrição ausente' : undefined,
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

    const handleConfirmImport = async () => {
        const validItems = parsedRows.filter((r) => r.isValid).map((r) => ({
            code: r.code,
            description: r.description,
            category: r.category,
            unit: r.unit,
            minimum_quantity: r.minimum_quantity,
            average_unit_cost: r.average_unit_cost,
        }));

        if (validItems.length === 0) {
            setErrorMessage('Nenhum item válido para importação.');
            return;
        }

        setLoading(true);
        try {
            await onImportBatch(validItems);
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
            <DialogContent className="max-w-2xl bg-surface-container-low border-border-subtle text-on-surface">
                <DialogHeader>
                    <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary-container border border-primary-container/30">
                            <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div>
                            <DialogTitle className="font-headline text-lg text-on-surface">
                                Importação de Insumos em Lote
                            </DialogTitle>
                            <DialogDescription className="text-xs text-on-surface-variant">
                                Carregue planilha CSV ou cole dados tabulares para cadastro massivo
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {errorMessage && (
                    <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMessage}</span>
                    </div>
                )}

                {!hasParsed ? (
                    <div className="space-y-4 py-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-medium text-on-surface-variant">
                                Arquivo de Planilha (.CSV)
                            </label>
                            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface-container border border-border-subtle text-xs font-medium text-primary-container hover:bg-surface-container-high transition-colors">
                                <Upload className="w-3.5 h-3.5" />
                                Escolher Arquivo
                                <input
                                    type="file"
                                    accept=".csv,text/csv,text/plain"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-on-surface-variant flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5" />
                                Ou cole dados no formato delimitado (ponto e vírgula ou vírgula):
                            </label>
                            <textarea
                                rows={7}
                                value={rawText}
                                onChange={(e) => setRawText(e.target.value)}
                                className="w-full font-mono text-[11px] rounded-md bg-surface-container-lowest border border-border-subtle p-3 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container"
                            />
                        </div>

                        <Button
                            type="button"
                            variant="sunrise"
                            size="sm"
                            onClick={() => parseCsvText(rawText)}
                            className="w-full"
                        >
                            Processar e Pré-Visualizar Linhas
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3 py-2">
                        <div className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle">
                            <span className="text-on-surface-variant">
                                Total Identificado: <strong className="text-on-surface">{parsedRows.length} linhas</strong>
                            </span>
                            <div className="flex items-center gap-3">
                                <span className="text-emerald-400 flex items-center gap-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> {parsedRows.filter((r) => r.isValid).length} válidos
                                </span>
                                {parsedRows.some((r) => !r.isValid) && (
                                    <span className="text-destructive flex items-center gap-1">
                                        <AlertCircle className="w-3.5 h-3.5" /> {parsedRows.filter((r) => !r.isValid).length} com erro
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="max-h-60 overflow-y-auto rounded-lg border border-border-subtle bg-surface-container-lowest">
                            <Table className="text-xs">
                                <TableHeader>
                                    <TableRow className="border-border-subtle/50">
                                        <TableHead className="text-on-surface-variant">Código</TableHead>
                                        <TableHead className="text-on-surface-variant">Descrição</TableHead>
                                        <TableHead className="text-on-surface-variant">Categoria</TableHead>
                                        <TableHead className="text-on-surface-variant">Unid</TableHead>
                                        <TableHead className="text-on-surface-variant text-right">Est. Mín</TableHead>
                                        <TableHead className="text-on-surface-variant text-right">Custo (R$)</TableHead>
                                        <TableHead className="text-on-surface-variant text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {parsedRows.map((row, idx) => (
                                        <TableRow key={idx} className="border-border-subtle/30">
                                            <TableCell className="font-mono font-medium">{row.code || '-'}</TableCell>
                                            <TableCell className="max-w-[160px] truncate">{row.description || '-'}</TableCell>
                                            <TableCell>{row.category}</TableCell>
                                            <TableCell className="uppercase">{row.unit}</TableCell>
                                            <TableCell className="text-right">{row.minimum_quantity}</TableCell>
                                            <TableCell className="text-right">{row.average_unit_cost.toFixed(2)}</TableCell>
                                            <TableCell className="text-center">
                                                {row.isValid ? (
                                                    <span className="text-[10px] text-emerald-400 font-semibold">OK</span>
                                                ) : (
                                                    <span className="text-[10px] text-destructive font-semibold">
                                                        {row.error}
                                                    </span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                )}

                <DialogFooter className="pt-3 border-t border-border-subtle/50 flex items-center justify-between">
                    {hasParsed ? (
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => setHasParsed(false)}
                            disabled={loading}
                        >
                            Voltar ao Editor
                        </Button>
                    ) : (
                        <div />
                    )}
                    <div className="flex items-center gap-2">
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
                                disabled={loading || parsedRows.filter((r) => r.isValid).length === 0}
                            >
                                {loading ? 'Importando...' : 'Efetivar Importação em Lote'}
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
