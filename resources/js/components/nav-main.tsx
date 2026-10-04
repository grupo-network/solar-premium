import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem, NavSector } from '@/types';

export function NavMain({
    items = [],
    sectors,
}: {
    items?: NavItem[];
    sectors?: NavSector[];
}) {
    const { isCurrentUrl } = useCurrentUrl();

    const activeSectors: NavSector[] =
        sectors && sectors.length > 0
            ? sectors
            : [{ title: 'Plataforma', items }];

    return (
        <>
            {activeSectors.map((sector) => (
                <SidebarGroup key={sector.title} className="px-2 py-0">
                    <SidebarGroupLabel>{sector.title}</SidebarGroupLabel>
                    <SidebarMenu>
                        {sector.items.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isCurrentUrl(item.href)}
                                    tooltip={{ children: item.title }}
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon />}
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </>
    );
}
