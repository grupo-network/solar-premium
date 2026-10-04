import React, { useState, useEffect } from 'react';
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
import { Wrench, CheckCircle2, AlertCircle } from 'lucide-react';

export interface ToolFormData {
    id?: number;
    patrimony_code: string;
    name: string;
    category: string;
    serial_number?: string;
    status?: 'available' | 'in_field' | 'maintenance';
    notes?: string;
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

export function ToolSheet({
    open,
    onOpenChange,
    toolToEdit,
    onSave,
}: ToolSheetProps) {
    const [patrimonyCode, setPatrimonyCode] = useState('');
    const [name, setName] = useState('');
    const [category, setCategory] = useState(TOOL_CATEGORIES[0]);
    const [serialNumber, setSerialNumber] = useState('');
    const [status, setStatus] = useState<'available' | 'in_field' | 'maintenance'>('available');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (toolToEdit) {
            setPatrimonyCode(toolToEdit.patrimony_code || '');
            setName(toolToEdit.name || '');
            setCategory(toolToEdit.category || TOOL_CATEGORIES[0]);
            setSerialNumber(toolToEdit.serial_number || '');
            setStatus(toolToEdit.status || 'available');
            setNotes(toolToEdit.notes || '');
        } else {
            setPatrimonyCode('');
            setName('');
            setCategory(TOOL_CATEGORIES[0]);
            setSerialNumber('');
            setStatus('available');
            setNotes('');
        }
        setErrorMessage(null);
    }, [toolToEdit, open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!patrimonyCode.trim()) {
            setErrorMessage('O código patrimonial (ex: FER-001) é obrigatório.');
            return;
        }

        if (!name.trim()) {
            setErrorMessage('O nome da ferramenta é obrigatório.');
            return;
        }

        setLoading(true);
        try {
            await onSave({
                id: toolToEdit?.id,
                patrimony_code: patrimonyCode.trim().toUpperCase(),
                name: name.trim(),
                category,
                serial_number: serialNumber.trim() || undefined,
                status,
                notes: notes.trim() || undefined,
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
                                {toolToEdit ? 'Editar Ferramenta Patrimonial' : 'Nova Ferramenta no Patrimônio'}
                            </SheetTitle>
                        </div>
                        <SheetDescription className="text-on-surface-variant text-sm font-sans">
                            Cadastre ferramentas, alicates e instrumentos técnicos sob controle de custódia.
                        </SheetDescription>
                    </SheetHeader>

                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="space-y-4 flex-1">
                        {/* Código Patrimonial */}
                        <div className="space-y-1.5">
                            <Label htmlFor="patrimonyCode" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                Código Patrimonial <span className="text-amber-500">*</span>
                            </Label>
                            <Input
                                id="patrimonyCode"
                                placeholder="Ex: FER-001, MC4-012"
                                value={patrimonyCode}
                                onChange={(e) => setPatrimonyCode(e.target.value)}
                                className="bg-surface-container-low border-border-subtle text-on-surface font-mono uppercase"
                                required
                            />
                        </div>

                        {/* Nome da Ferramenta */}
                        <div className="space-y-1.5">
                            <Label htmlFor="toolName" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                Nome / Identificação <span className="text-amber-500">*</span>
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
                                <Label htmlFor="toolCategory" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                    Categoria <span className="text-amber-500">*</span>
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
                                <Label htmlFor="serialNumber" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                    Nº de Série (Opcional)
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
                                <Label htmlFor="toolStatus" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                    Estado Operacional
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
                            <Label htmlFor="notes" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                Observações do Ativo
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
                            disabled={loading}
                            className="gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{loading ? 'Salvando...' : toolToEdit ? 'Atualizar Ferramenta' : 'Salvar Ferramenta'}</span>
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
