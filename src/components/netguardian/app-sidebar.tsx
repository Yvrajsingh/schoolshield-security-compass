import { Link, useRouterState } from "@tanstack/react-router";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { LogoMark } from "./logo";
import { NAV_ITEMS, type NavItem } from "./nav";

const GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "Workspace", items: NAV_ITEMS.slice(0, 1) },
  { label: "Assessment modules", items: NAV_ITEMS.slice(1, 6) },
  { label: "Manage", items: NAV_ITEMS.slice(6) },
];

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <Link to="/" onClick={() => setOpenMobile(false)} className="flex items-center gap-3 rounded-md px-1 py-1.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
          <LogoMark className={collapsed ? "size-6" : "size-9"} />
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block font-display text-base font-semibold leading-tight text-foreground">NetGuardian</span>
              <span className="block truncate text-[10px] font-medium uppercase tracking-[0.14em] text-primary">Detect. Analyse. Protect.</span>
            </span>
          ) : null}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = pathname === item.to;
                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className="relative data-[active=true]:text-primary data-[active=true]:before:absolute data-[active=true]:before:inset-y-1.5 data-[active=true]:before:left-0 data-[active=true]:before:w-0.5 data-[active=true]:before:rounded-full data-[active=true]:before:bg-primary"
                      >
                        <Link to={item.to} onClick={() => setOpenMobile(false)} aria-current={active ? "page" : undefined}>
                          <item.icon aria-hidden />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {!collapsed ? (
        <SidebarFooter className="border-t border-sidebar-border">
          <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-warning">Simulation mode</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">No real scanning is performed. All results are fictional samples.</p>
          </div>
          <p className="px-1 text-[11px] text-muted-foreground">Version 1.0 Prototype</p>
        </SidebarFooter>
      ) : null}
    </Sidebar>
  );
}
