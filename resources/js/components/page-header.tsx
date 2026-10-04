import { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { StatusPill } from '@/components/ui/status-pill';

interface PageHeaderProps {
    title: string;
    description?: string;
    badge?: string;
    badgeVariant?: 'default' | 'sunrise' | 'secondary' | 'emerald' | 'destructive' | 'outline' | 'warning';
    statusBadge?: { label: string; variant?: any; dot?: boolean };
    eyebrow?: string;
    actions?: ReactNode;
    children?: ReactNode;
}

export function PageHeader({
    title,
    description,
    badge,
    badgeVariant = 'sunrise',
    statusBadge,
    eyebrow,
    actions,
    children,
}: PageHeaderProps) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle/50 pb-3 pt-1">
            <div className="flex items-center gap-3 truncate">
                <h1 className="font-headline text-lg sm:text-xl font-semibold tracking-tight text-on-surface truncate">
                    {title}
                </h1>

                {/* Se fornecido badge compacto inline */}
                {statusBadge && (
                    <StatusPill
                        status={statusBadge.variant || 'live'}
                        label={statusBadge.label}
                        dot={statusBadge.dot !== false}
                    />
                )}
                {!statusBadge && badge && (
                    <Badge variant={badgeVariant} dot>
                        {badge}
                    </Badge>
                )}
            </div>

            {(actions || children) && (
                <div className="flex items-center gap-2 shrink-0">
                    {actions}
                    {children}
                </div>
            )}
        </div>
    );
}

