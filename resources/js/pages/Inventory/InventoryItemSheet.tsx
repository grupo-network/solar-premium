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
    code: string;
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
    const [code, setCode] = useState('');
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
            setCode(itemToEdit.code || '');
            setDescription(itemToEdit.description || '');
            setCategory(itemToEdit.category || CATEGORIES[0]);
            setUnit(itemToEdit.unit || 'un');
            setMinimumQuantity(String(itemToEdit.minimum_quantity ?? 0));
            setAverageUnitCost(String(itemToEdit.average_unit_cost ?? 0));
            setNotes(itemToEdit.notes || '');
        } else {
            setCode('');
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

        if (!code.trim()) {
            setErrorMessage('O código SKU é obrigatório.');
            return;
        }

        if (!description.trim()) {
            setErrorMessage('A descrição do item é obrigatória.');
            return;
        }

        setLoading(true);
        try {
            await onSave({
                id: itemToEdit?.id,
                code: code.trim().toUpperCase(),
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
            <SheetContent className="w-full sm:max-w-md bg-surface-container-low border-border-subtle text-on-surface overflow-y-auto">
                <SheetHeader className="pb-4 border-b border-border-subtle/50">
                    <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary-container border border-primary-container/30">
                            <Package className="w-5 h-5" />
                        </div>
                        <div>
                            <SheetTitle className="font-headline text-lg text-on-surface">
                                {itemToEdit ? 'Editar Insumo' : 'Novo Insumo'}
                            </SheetTitle>
                            <SheetDescription className="text-xs text-on-surface-variant">
                                Cadastro no catálogo do almoxarifado solar
                            </SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    {errorMessage && (
                        <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-xs flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <Label htmlFor="item-code" className="text-xs font-medium text-on-surface-variant">
                            Código / SKU <span className="text-primary-container">*</span>
                        </Label>
                        <Input
                            id="item-code"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="Ex: CAB-SOLAR-001"
                            className="font-mono uppercase bg-surface-container-lowest border-border-subtle text-on-surface"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="item-desc" className="text-xs font-medium text-on-surface-variant">
                            Descrição Detalhada <span className="text-primary-container">*</span>
                        </Label>
                        <Input
                            id="item-desc"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Ex: Cabo Solar 6mm Preto 1.8kV Cobre Estanhado"
                            className="bg-surface-container-lowest border-border-subtle text-on-surface"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="item-cat" className="text-xs font-medium text-on-surface-variant">
                                Categoria
                            </Label>
                            <select
                                id="item-cat"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full h-9 rounded-md bg-surface-container-lowest border border-border-subtle px-3 py-1 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container"
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c} className="bg-surface-container text-on-surface">
                                        {c}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="item-unit" className="text-xs font-medium text-on-surface-variant">
                                Unidade de Medida
                            </Label>
                            <select
                                id="item-unit"
                                value={unit}
                                onChange={(e) => setUnit(e.target.value)}
                                className="w-full h-9 rounded-md bg-surface-container-lowest border border-border-subtle px-3 py-1 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container"
                            >
                                {UNITS.map((u) => (
                                    <option key={u} value={u} className="bg-surface-container text-on-surface">
                                        {u.toUpperCase()}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="item-min" className="text-xs font-medium text-on-surface-variant">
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
                                className="bg-surface-container-lowest border-border-subtle text-on-surface"
                            />
                            <p className="text-[10px] text-on-surface-variant">
                                0 desabilita alertas de estoque crítico
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="item-cost" className="text-xs font-medium text-on-surface-variant">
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
                                className="bg-surface-container-lowest border-border-subtle text-on-surface"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="item-notes" className="text-xs font-medium text-on-surface-variant">
                            Observações / Especificações do Fabricante
                        </Label>
                        <textarea
                            id="item-notes"
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Informações técnicas adicionais..."
                            className="w-full rounded-md bg-surface-container-lowest border border-border-subtle p-3 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container resize-none"
                        />
                    </div>

                    <SheetFooter className="pt-4 border-t border-border-subtle/50 flex items-center justify-end gap-2">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="sunrise"
                            size="sm"
                            disabled={loading}
                            className="gap-1.5"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            {loading ? 'Salvando...' : 'Salvar Insumo'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
