import React, { useState, useEffect, useMemo } from 'react';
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
import { ArrowDownLeft, ArrowUpRight, AlertTriangle, Building2, Warehouse, HelpCircle } from 'lucide-react';

export interface InventoryItemOption {
    id: number;
    description: string;
    unit: string;
    current_quantity: number;
    average_unit_cost: number;
}

export interface ProjectOption {
    id: number;
    code: string;
    client_name: string;
}

export interface InventoryMovementPayload {
    inventory_item_id: number;
    type: 'entry' | 'exit';
    quantity: number;
    unit_cost?: number;
    destination_type?: 'project' | 'internal' | 'other';
    project_id?: number | null;
    other_destination_notes?: string | null;
    supplier?: string | null;
    invoice_number?: string | null;
}

interface InventoryMovementSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: InventoryItemOption[];
    projects: ProjectOption[];
    preselectedItemId?: number | null;
    onConfirm: (payload: InventoryMovementPayload) => Promise<boolean | void>;
}

export function InventoryMovementSheet({
    open,
    onOpenChange,
    items,
    projects,
    preselectedItemId,
    onConfirm,
}: InventoryMovementSheetProps) {
    const [type, setType] = useState<'entry' | 'exit'>('exit');
    const [selectedItemId, setSelectedItemId] = useState<number>(0);
    const [quantity, setQuantity] = useState<string>('');
    const [unitCost, setUnitCost] = useState<string>('');
    const [destinationType, setDestinationType] = useState<'project' | 'internal' | 'other'>('project');
    const [projectId, setProjectId] = useState<number | ''>('');
    const [otherNotes, setOtherNotes] = useState<string>('');
    const [supplier, setSupplier] = useState<string>('');
    const [invoiceNumber, setInvoiceNumber] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            if (preselectedItemId && items.some((i) => i.id === preselectedItemId)) {
                setSelectedItemId(preselectedItemId);
            } else if (items.length > 0) {
                setSelectedItemId(items[0].id);
            }
            setQuantity('');
            setUnitCost('');
            setDestinationType('project');
            setProjectId(projects.length > 0 ? projects[0].id : '');
            setOtherNotes('');
            setSupplier('');
            setInvoiceNumber('');
            setErrorMessage(null);
        }
    }, [open, preselectedItemId, items, projects]);

    const currentSelectedItem = useMemo(() => {
        return items.find((i) => i.id === selectedItemId) || null;
    }, [items, selectedItemId]);

    // Atualiza custo unitario sugerido quando seleciona item para entrada
    useEffect(() => {
        if (currentSelectedItem && type === 'entry' && !unitCost) {
            setUnitCost(String(currentSelectedItem.average_unit_cost || '0.00'));
        }
    }, [currentSelectedItem, type, unitCost]);

    const isExitExceedingBalance = useMemo(() => {
        if (type !== 'exit' || !currentSelectedItem) return false;
        const q = parseFloat(quantity) || 0;
        return q > currentSelectedItem.current_quantity;
    }, [type, quantity, currentSelectedItem]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!selectedItemId) {
            setErrorMessage('Selecione um insumo.');
            return;
        }

        const numQty = parseFloat(quantity);
        if (!numQty || numQty <= 0) {
            setErrorMessage('A quantidade deve ser maior que zero.');
            return;
        }

        if (type === 'exit') {
            if (numQty > (currentSelectedItem?.current_quantity ?? 0)) {
                setErrorMessage(
                    `Saldo insuficiente! Saldo atual em estoque: ${currentSelectedItem?.current_quantity} ${currentSelectedItem?.unit}. Saídas negativas são bloqueadas.`
                );
                return;
            }

            if (destinationType === 'project' && !projectId) {
                setErrorMessage('Selecione a Usina/Projeto ativa para apropriação dos custos.');
                return;
            }

            if (destinationType === 'other' && !otherNotes.trim()) {
                setErrorMessage('A justificativa é obrigatória para retiradas com destino Outro Fim.');
                return;
            }
        }

        setLoading(true);
        try {
            await onConfirm({
                inventory_item_id: selectedItemId,
                type,
                quantity: numQty,
                unit_cost: type === 'entry' ? parseFloat(unitCost) || 0 : undefined,
                destination_type: type === 'exit' ? destinationType : undefined,
                project_id: type === 'exit' && destinationType === 'project' ? Number(projectId) : null,
                other_destination_notes: type === 'exit' && destinationType === 'other' ? otherNotes.trim() : null,
                supplier: type === 'entry' ? supplier.trim() || null : null,
                invoice_number: type === 'entry' ? invoiceNumber.trim() || null : null,
            });
            onOpenChange(false);
        } catch (err: any) {
            setErrorMessage(err?.response?.data?.message || err?.message || 'Erro ao registrar movimentação.');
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
                            <div
                                className={`size-8 rounded-lg flex items-center justify-center ${
                                    type === 'exit'
                                        ? 'bg-warning-container text-warning'
                                        : 'bg-emerald-500/20 text-emerald-400'
                                }`}
                            >
                                {type === 'exit' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                            </div>
                            <SheetTitle className="font-headline text-xl text-on-surface">
                                Registrar Movimentação
                            </SheetTitle>
                        </div>
                        <SheetDescription className="text-on-surface-variant text-sm font-sans">
                            Lançamento de entradas de compra ou saídas para usinas e canteiros.
                        </SheetDescription>
                    </SheetHeader>

                    {errorMessage && (
                        <div
                            role="alert"
                            className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-center gap-2"
                        >
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="space-y-4 flex-1">
                        {/* Alternador de Tipo de Movimentação */}
                        <div className="grid grid-cols-2 gap-2 p-1 bg-surface-container-low rounded-lg border border-border-subtle">
                            <button
                                type="button"
                                onClick={() => setType('exit')}
                                className={`py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                                    type === 'exit'
                                        ? 'bg-warning-container text-on-warning-container border border-warning-border shadow-sm'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <ArrowUpRight className="w-4 h-4" />
                                Saída / Retirada
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('entry')}
                                className={`py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                                    type === 'entry'
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <ArrowDownLeft className="w-4 h-4" />
                                Entrada / Compra
                            </button>
                        </div>

                        {/* Seleção do Insumo */}
                        <div className="space-y-1.5">
                            <Label htmlFor="mov-item" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                Insumo do Almoxarifado <span className="text-warning">*</span>
                            </Label>
                            <select
                                id="mov-item"
                                value={selectedItemId}
                                onChange={(e) => setSelectedItemId(Number(e.target.value))}
                                className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm px-3 focus:outline-none focus:ring-1 focus:ring-primary-container"
                            >
                                {items.map((i) => (
                                    <option key={i.id} value={i.id} className="bg-surface-container-high text-on-surface">
                                        #{i.id} - {i.description} (Saldo: {i.current_quantity} {i.unit})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Cartão de Saldo Atual do Item Selecionado */}
                        {currentSelectedItem && (
                            <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-border-subtle/60 flex items-center justify-between text-xs">
                                <span className="text-on-surface-variant">Saldo Disponível no Galpão</span>
                                <span className="font-mono font-bold text-on-surface">
                                    {currentSelectedItem.current_quantity} {currentSelectedItem.unit}
                                </span>
                            </div>
                        )}

                        {/* Quantidade */}
                        <div className="space-y-1.5">
                            <Label htmlFor="mov-qty" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                Quantidade a Movimentar <span className="text-warning">*</span>
                            </Label>
                            <Input
                                id="mov-qty"
                                type="number"
                                step="any"
                                min="0.0001"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                placeholder="0"
                                className={`bg-surface-container-low border-border-subtle text-on-surface font-mono ${
                                    isExitExceedingBalance ? 'border-destructive focus-visible:ring-destructive' : ''
                                }`}
                                required
                            />
                            {isExitExceedingBalance && (
                                <p className="text-[11px] text-destructive flex items-center gap-1">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                    Quantidade excede o saldo atual ({currentSelectedItem?.current_quantity} {currentSelectedItem?.unit}). Saldo negativo é bloqueado!
                                </p>
                            )}
                        </div>

                        {/* Campos específicos para ENTRADA */}
                        {type === 'entry' && (
                            <div className="space-y-3 pt-2 border-t border-border-subtle/40">
                                <div className="space-y-1.5">
                                    <Label htmlFor="mov-cost" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                        Custo Unitário de Entrada (R$)
                                    </Label>
                                    <Input
                                        id="mov-cost"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={unitCost}
                                        onChange={(e) => setUnitCost(e.target.value)}
                                        placeholder="0.00"
                                        className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                    />
                                    <p className="text-[11px] text-on-surface-variant/80">
                                        O sistema recalculará o custo médio ponderado do estoque automaticamente.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="mov-supplier" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                            Fornecedor
                                        </Label>
                                        <Input
                                            id="mov-supplier"
                                            value={supplier}
                                            onChange={(e) => setSupplier(e.target.value)}
                                            placeholder="Ex: Prysmian Brasil"
                                            className="bg-surface-container-low border-border-subtle text-on-surface"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="mov-invoice" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                            Número da NF
                                        </Label>
                                        <Input
                                            id="mov-invoice"
                                            value={invoiceNumber}
                                            onChange={(e) => setInvoiceNumber(e.target.value)}
                                            placeholder="NF-e 12345"
                                            className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Campos específicos para SAÍDA / RETIRADA */}
                        {type === 'exit' && (
                            <div className="space-y-3 pt-2 border-t border-border-subtle/40">
                                <div className="space-y-1.5">
                                    <Label className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                        Destino da Retirada <span className="text-warning">*</span>
                                    </Label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setDestinationType('project')}
                                            className={`p-2.5 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors ${
                                                destinationType === 'project'
                                                    ? 'bg-primary-container/20 border-primary-container text-primary-container'
                                                    : 'bg-surface-container-low border-border-subtle text-on-surface-variant hover:text-on-surface'
                                            }`}
                                        >
                                            <Building2 className="w-4 h-4" />
                                            <span>Usina Solar</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDestinationType('internal')}
                                            className={`p-2.5 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors ${
                                                destinationType === 'internal'
                                                    ? 'bg-primary-container/20 border-primary-container text-primary-container'
                                                    : 'bg-surface-container-low border-border-subtle text-on-surface-variant hover:text-on-surface'
                                            }`}
                                        >
                                            <Warehouse className="w-4 h-4" />
                                            <span>Galpão</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDestinationType('other')}
                                            className={`p-2.5 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors ${
                                                destinationType === 'other'
                                                    ? 'bg-primary-container/20 border-primary-container text-primary-container'
                                                    : 'bg-surface-container-low border-border-subtle text-on-surface-variant hover:text-on-surface'
                                            }`}
                                        >
                                            <HelpCircle className="w-4 h-4" />
                                            <span>Outro Fim</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Destino: USINA ATIVA */}
                                {destinationType === 'project' && (
                                    <div className="space-y-1.5">
                                        <Label htmlFor="mov-proj" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                            Projeto / Usina Ativa <span className="text-warning">*</span>
                                        </Label>
                                        <select
                                            id="mov-proj"
                                            value={projectId}
                                            onChange={(e) => setProjectId(e.target.value ? Number(e.target.value) : '')}
                                            className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm px-3 focus:outline-none focus:ring-1 focus:ring-primary-container"
                                            required
                                        >
                                            <option value="" className="bg-surface-container-high text-on-surface">
                                                Selecione uma usina...
                                            </option>
                                            {projects.map((p) => (
                                                <option key={p.id} value={p.id} className="bg-surface-container-high text-on-surface">
                                                    [{p.code}] {p.client_name}
                                                </option>
                                            ))}
                                        </select>
                                        <p className="text-[11px] text-on-surface-variant/80">
                                            O custo de material será alocado diretamente no balanço da obra.
                                        </p>
                                    </div>
                                )}

                                {/* Destino: OUTRO FIM */}
                                {destinationType === 'other' && (
                                    <div className="space-y-1.5">
                                        <Label htmlFor="mov-other-notes" className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                                            Justificativa Obrigatória <span className="text-warning">*</span>
                                        </Label>
                                        <textarea
                                            id="mov-other-notes"
                                            rows={3}
                                            value={otherNotes}
                                            onChange={(e) => setOtherNotes(e.target.value)}
                                            placeholder="Especifique detalhadamente a finalidade desta saída de insumo..."
                                            className="w-full rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm p-3 focus:outline-none focus:ring-1 focus:ring-primary-container resize-none"
                                            required
                                        />
                                    </div>
                                )}
                            </div>
                        )}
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
                            variant={type === 'exit' ? 'sunrise' : 'emerald'}
                            disabled={loading || isExitExceedingBalance}
                            className="gap-2"
                        >
                            <span>{loading ? 'Processando...' : 'Confirmar Movimentação'}</span>
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
