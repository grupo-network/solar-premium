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
import { Package, CheckCircle2, AlertCircle } from 'lucide-react';

export interface InventoryItemFormData {
    id?: number;
    description: string;
    category: string;
    unit: string;
    minimum_quantity: number;
    average_unit_cost: number;
    notes?: string;
}

interface InventoryItemSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    itemToEdit?: InventoryItemFormData | null;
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

const UNITS = ['un', 'm', 'cx', 'kg', 'rl', 'pc'];

export function InventoryItemSheet({
    open,
    onOpenChange,
    itemToEdit,
    onSave,
}: InventoryItemSheetProps) {
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [unit, setUnit] = useState('un');
    const [minimumQuantity, setMinimumQuantity] = useState('0');
    const [averageUnitCost, setAverageUnitCost] = useState('0.00');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (itemToEdit) {
            setDescription(itemToEdit.description || '');
            setCategory(itemToEdit.category || CATEGORIES[0]);
            setUnit(itemToEdit.unit || 'un');
            setMinimumQuantity(String(itemToEdit.minimum_quantity ?? 0));
            setAverageUnitCost(String(itemToEdit.average_unit_cost ?? 0));
            setNotes(itemToEdit.notes || '');
        } else {
            setDescription('');
            setCategory(CATEGORIES[0]);
            setUnit('un');
            setMinimumQuantity('0');
            setAverageUnitCost('0.00');
            setNotes('');
        }
        setErrorMessage(null);
    }, [itemToEdit, open]);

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
                minimum_quantity: parseFloat(minimumQuantity) || 0,
                average_unit_cost: parseFloat(averageUnitCost) || 0,
                notes: notes.trim() || undefined,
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
                        {/* ID numérico único do sistema */}
                        <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-border-subtle/60 flex items-center justify-between text-xs">
                            <span className="text-on-surface-variant">ID Numérico do Sistema</span>
                            {itemToEdit?.id ? (
                                <span className="font-mono font-bold text-primary-container">
                                    #{itemToEdit.id}
                                </span>
                            ) : (
                                <span className="text-[11px] text-on-surface-variant/80">
                                    Gerado automaticamente ao cadastrar
                                </span>
                            )}
                        </div>

                        {/* Descrição Detalhada */}
                        <div className="space-y-1.5">
                            <Label htmlFor="item-desc" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                Descrição Detalhada <span className="text-amber-500">*</span>
                            </Label>
                            <Input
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
                                <Label htmlFor="item-cat" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                    Categoria <span className="text-amber-500">*</span>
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
                                <Label htmlFor="item-unit" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                    Unidade de Medida <span className="text-amber-500">*</span>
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

                        {/* Estoque Mínimo e Custo Médio */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="item-min" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                    Estoque Mínimo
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
                                    0 desabilita alertas de estoque crítico
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="item-cost" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                    Custo Médio Unitário (R$)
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
                            <Label htmlFor="item-notes" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                Observações / Especificações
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
                            disabled={loading}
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
