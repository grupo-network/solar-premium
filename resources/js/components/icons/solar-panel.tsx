import { createLucideIcon } from 'lucide-react';

/**
 * Ícone customizado de placa fotovoltaica sem sol, desenhado na grade estrita
 * 24x24 e traço uniforme (strokeWidth=2) do padrão Lucide.
 */
export const SolarPanel = createLucideIcon('SolarPanel', [
    [
        'path',
        {
            d: 'M4.72 5.47Q5 4 6.5 4h11q1.5 0 1.78 1.47l1.94 10.06Q21.5 17 20 17H4q-1.5 0-1.22-1.47Z',
            key: 'panel-frame',
        },
    ],
    ['path', { d: 'M3.75 10.5h16.5', key: 'grid-h' }],
    ['path', { d: 'M8.5 4 7.25 17', key: 'grid-v1' }],
    ['path', { d: 'M12 4v13', key: 'grid-v2' }],
    ['path', { d: 'M15.5 4 16.75 17', key: 'grid-v3' }],
    ['path', { d: 'M12 17v4', key: 'stem' }],
    ['path', { d: 'M8 21h8', key: 'base' }],
]);
