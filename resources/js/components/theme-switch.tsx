import { Monitor, Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import type { Appearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

const OPTIONS: { value: Appearance; icon: LucideIcon; label: string }[] = [
    { value: 'light', icon: Sun, label: 'Claro' },
    { value: 'dark', icon: Moon, label: 'Escuro' },
    { value: 'system', icon: Monitor, label: 'Sistema' },
];

/**
 * Seletor de tema no rodapé da sidebar, no mesmo formato segmentado de
 * Configurações > Aparência. Com a sidebar recolhida vira um único botão
 * que alterna entre claro e escuro.
 */
export function ThemeSwitch() {
    const { appearance, resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <>
            {/* Expandida: controle segmentado */}
            <div
                role="radiogroup"
                aria-label="Tema"
                className="flex gap-0.5 rounded-lg bg-surface-container p-1 group-data-[collapsible=icon]:hidden"
            >
                {OPTIONS.map(({ value, icon: Icon, label }) => {
                    const active = appearance === value;

                    return (
                        <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateAppearance(value)}
                            className={cn(
                                'flex h-7 min-w-0 flex-auto cursor-pointer items-center justify-center gap-1 rounded-md px-1 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                                active
                                    ? 'bg-surface-container-lowest font-medium text-on-surface shadow-xs dark:bg-surface-container-highest'
                                    : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
                            )}
                        >
                            <Icon className="size-3.5 shrink-0" />
                            <span className="truncate">{label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Recolhida: um botão que alterna claro/escuro */}
            <SidebarMenu className="hidden group-data-[collapsible=icon]:flex">
                <SidebarMenuItem>
                    <SidebarMenuButton
                        onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
                        tooltip={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
                        className="cursor-pointer text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                    >
                        {isDark ? <Moon className="size-4 shrink-0" /> : <Sun className="size-4 shrink-0" />}
                        <span className="sr-only">Alternar tema</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </>
    );
}
