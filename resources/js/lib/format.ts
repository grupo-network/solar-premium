// Formatação numérica única da interface (pt-BR): 1.136,5 kWp · 12,4% · R$ 333 mil

const decimalFormatters = new Map<number, Intl.NumberFormat>();

/** Número com casas decimais fixas no padrão brasileiro, por exemplo `47,5` */
export function formatDecimal(value: number | null | undefined, digits = 1): string {
    const safe = Number.isFinite(value) ? (value as number) : 0;
    let formatter = decimalFormatters.get(digits);

    if (!formatter) {
        formatter = new Intl.NumberFormat('pt-BR', {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits,
        });
        decimalFormatters.set(digits, formatter);
    }

    return formatter.format(safe);
}

/** Valor monetário compacto: `R$ 333 mil`, `R$ 1,2 mi` */
export function formatCompactBRL(value: number): string {
    if (value >= 1_000_000) {
        return `R$ ${formatDecimal(value / 1_000_000, 1)} mi`;
    }

    if (value >= 1_000) {
        return `R$ ${formatDecimal(value / 1_000, 0)} mil`;
    }

    return `R$ ${formatDecimal(value, 0)}`;
}
