import { useNavigate, useRouterState, Link } from "@tanstack/react-router";
import { Activity, Bell, CheckCheck, ClipboardList, FileText, FlaskConical, RotateCcw, Search, Settings, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { formatRelative } from "@/lib/netguardian/format";
import { accessPoints, lanDevices, routers, servers, switches, websiteTargets, wirelessNetworks } from "@/lib/netguardian/sample-data";
import { useWorkspace } from "@/lib/netguardian/store";
import type { ActivityEvent } from "@/lib/netguardian/types";
import { Pill } from "./badges";
import { useOpenFinding } from "./finding-detail";
import { NAV_ITEMS, titleForPath, type AppPath } from "./nav";
import { ResetDemoDialog } from "./reset-dialog";

const ASSETS: { label: string; hint: string; to: AppPath }[] = [
  ...websiteTargets.map((a) => ({ label: a.host, hint: "Website", to: "/website-security" as const })),
  ...lanDevices.map((a) => ({ label: a.hostname, hint: `LAN device · ${a.address}`, to: "/lan-security" as const })),
  ...wirelessNetworks.map((a) => ({ label: a.ssid, hint: "Wireless network", to: "/wlan-security" as const })),
  ...accessPoints.map((a) => ({ label: a.name, hint: `Access point · ${a.location}`, to: "/wlan-security" as const })),
  ...routers.map((a) => ({ label: a.name, hint: `Router · ${a.role}`, to: "/infrastructure-security" as const })),
  ...switches.map((a) => ({ label: a.name, hint: `Switch · ${a.location}`, to: "/infrastructure-security" as const })),
  ...servers.map((a) => ({ label: a.hostname, hint: `Server · ${a.role}`, to: "/server-security" as const })),
];

const EVENT_ICON: Record<ActivityEvent["kind"], typeof Activity> = {
  assessment: Activity,
  finding: ClipboardList,
  report: FileText,
  system: ShieldCheck,
};

export function ActivityRow({ event, now }: { event: ActivityEvent; now: number }) {
  const Icon = EVENT_ICON[event.kind];
  return (
    <li className="flex items-start gap-3 py-2.5">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-3.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm leading-snug text-foreground">{event.message}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{formatRelative(event.at, now)}</p>
      </div>
    </li>
  );
}

export function TopBar() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const openFinding = useOpenFinding();
  const { state, ready, markNotificationsRead, saveError } = useWorkspace();
  const [searchOpen, setSearchOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    setNow(Date.now());
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const unread = useMemo(
    () => (ready ? state.activity.filter((e) => state.notificationsReadAt === null || e.at > state.notificationsReadAt).length : 0),
    [ready, state.activity, state.notificationsReadAt],
  );
  const initials = state.settings.displayName
    .split(/\s+/)
    .map((p) => p[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const go = (to: AppPath) => {
    setSearchOpen(false);
    void navigate({ to });
  };

  return (
    <header className="glass sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border px-3 sm:px-4">
      <SidebarTrigger aria-label="Toggle navigation" className="shrink-0" />
      <div className="min-w-0 flex-1 sm:flex-none">
        <p className="truncate font-display text-sm font-semibold text-foreground sm:text-base">{titleForPath(pathname)}</p>
      </div>

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="ml-4 hidden h-9 min-w-0 max-w-md flex-1 cursor-pointer items-center gap-2 rounded-lg border border-input bg-background/60 px-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:flex"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="truncate">Search pages, findings and assets</span>
        <kbd className="ml-auto hidden rounded border border-border px-1.5 font-mono text-[10px] lg:inline">Ctrl K</kbd>
      </button>

      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <Pill tone="warning" className="rounded-md font-mono text-[10px] uppercase tracking-wider">
          <FlaskConical className="size-3" aria-hidden />
          <span className="hidden sm:inline">Simulation mode</span>
          <span className="sm:hidden">Sim</span>
        </Pill>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 px-2" aria-label="System status">
              <span className={saveError ? "size-2 rounded-full bg-warning" : "animate-pulse-dot size-2 rounded-full bg-success"} aria-hidden />
              <span className="hidden text-xs lg:inline">{saveError ? "Attention" : "Operational"}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72">
            <p className="text-sm font-semibold">System status</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Interface</span>
                <Pill tone="success" dot>Operational</Pill>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Demo data storage</span>
                <Pill tone={saveError ? "warning" : "success"} dot>{saveError ? "Not saving" : "This browser"}</Pill>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Supabase</span>
                <Pill tone="neutral">Not Connected</Pill>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Assessment backend</span>
                <Pill tone="neutral">Not Connected</Pill>
              </li>
            </ul>
            {saveError ? <p className="mt-3 text-xs text-warning">{saveError}</p> : null}
          </PopoverContent>
        </Popover>

        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
          <Search />
        </Button>

        <Popover onOpenChange={(o) => o && setNow(Date.now())}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}>
              <Bell />
              {unread > 0 ? (
                <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-4 text-primary-foreground">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[min(22rem,calc(100vw-1.5rem))] p-0">
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <p className="text-sm font-semibold">Notifications</p>
              <Button variant="ghost" size="sm" disabled={unread === 0} onClick={markNotificationsRead}>
                <CheckCheck />
                Mark all read
              </Button>
            </div>
            <ul className="max-h-80 divide-y divide-border overflow-y-auto px-4">
              {state.activity.slice(0, 8).map((e) => (
                <ActivityRow key={e.id} event={e} now={now} />
              ))}
            </ul>
            <p className="border-t border-border px-4 py-2 text-[11px] text-muted-foreground">Simulated events only.</p>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="User menu"
              className="bg-gradient-brand flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs font-bold text-primary-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {initials || <UserRound className="size-4" />}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>
              <p className="truncate text-sm font-semibold">{state.settings.displayName}</p>
              <p className="truncate text-xs font-normal text-muted-foreground">{state.settings.email}</p>
              <p className="mt-1 text-xs font-normal text-primary">{state.settings.role} · demo profile</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setResetOpen(true)}>
              <RotateCcw />
              Reset demo data
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ResetDemoDialog open={resetOpen} onOpenChange={setResetOpen} />

      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput placeholder="Search pages, findings and assets" />
        <CommandList>
          <CommandEmpty>No matches in the demonstration workspace.</CommandEmpty>
          <CommandGroup heading="Pages">
            {NAV_ITEMS.map((item) => (
              <CommandItem key={item.to} value={`page ${item.title}`} onSelect={() => go(item.to)}>
                <item.icon />
                {item.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Sample findings">
            {state.findings.map((f) => (
              <CommandItem
                key={f.id}
                value={`${f.id} ${f.title} ${f.affectedAsset}`}
                onSelect={() => {
                  setSearchOpen(false);
                  openFinding(f.id);
                }}
              >
                <ClipboardList />
                <span className="font-mono text-xs text-primary">{f.id}</span>
                <span className="truncate">{f.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Fictional assets">
            {ASSETS.map((a) => (
              <CommandItem key={`${a.to}-${a.label}`} value={`${a.label} ${a.hint}`} onSelect={() => go(a.to)}>
                <ShieldCheck />
                <span className="truncate">{a.label}</span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">{a.hint}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </header>
  );
}
