import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, AlertOctagon, AlertTriangle, ArrowRight, Boxes, CheckCircle2, ClipboardCheck, ClipboardList } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ModuleStatusBadge, SEVERITY_COLOR, SeverityBadge } from "@/components/netguardian/badges";
import { useOpenFinding } from "@/components/netguardian/finding-detail";
import { MODULE_ICONS } from "@/components/netguardian/module-icons";
import { EmptyState, MetricCard, Section } from "@/components/netguardian/page";
import { ActivityRow } from "@/components/netguardian/top-bar";
import { Button } from "@/components/ui/button";
import { formatDate, shortDay } from "@/lib/netguardian/format";
import { SEVERITIES, severityCounts } from "@/lib/netguardian/report";
import { MODULES, MODULE_ORDER } from "@/lib/netguardian/sample-data";
import { useWorkspace } from "@/lib/netguardian/store";
import type { ModuleStatus } from "@/lib/netguardian/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview | NetGuardian" },
      { name: "description", content: "NetGuardian overview: simulated security posture, findings by severity and assessment activity for school infrastructure." },
      { property: "og:title", content: "Overview | NetGuardian" },
      { property: "og:description", content: "Your centralised school infrastructure security assessment workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

const TOOLTIP_STYLE = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  color: "var(--foreground)",
  fontSize: 12,
};

const STATUSES: ModuleStatus[] = ["Not Started", "In Progress", "Completed", "Requires Review"];

function Overview() {
  const { state, stats, moduleStatus } = useWorkspace();
  const openFinding = useOpenFinding();
  const [now, setNow] = useState(0);
  useEffect(() => setNow(Date.now()), [state.activity]);

  const counts = useMemo(() => severityCounts(state.findings), [state.findings]);
  const pieData = SEVERITIES.map((s) => ({ name: s, value: counts[s] })).filter((d) => d.value > 0);

  const activityData = useMemo(() => {
    const byDay = new Map<string, { day: string; label: string; Assessments: number; "Findings recorded": number }>();
    for (const s of [...state.sessions].reverse()) {
      const day = s.date.slice(0, 10);
      const row = byDay.get(day) ?? { day, label: shortDay(s.date), Assessments: 0, "Findings recorded": 0 };
      row.Assessments += 1;
      row["Findings recorded"] += s.findingsCount;
      byDay.set(day, row);
    }
    return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
  }, [state.sessions]);

  const recentFindings = useMemo(
    () => [...state.findings].sort((a, b) => b.identifiedAt.localeCompare(a.identifiedAt) || a.id.localeCompare(b.id)).slice(0, 6),
    [state.findings],
  );

  return (
    <div className="space-y-6">
      <section className="panel-accent animate-fade-up relative overflow-hidden p-5 sm:p-7">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Detect. Analyse. Protect.</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
          Welcome to <span className="text-gradient-brand">NetGuardian</span>.
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">Your centralised school infrastructure security assessment workspace.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/website-security">
              Start an assessment
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/reports">Open Reporting Centre</Link>
          </Button>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-6">
        <MetricCard label="Total Assets" value={stats.totalAssets} hint="Across all inventories" icon={Boxes} />
        <MetricCard label="Assessments Completed" value={stats.assessmentsCompleted} hint="Simulation runs" icon={ClipboardCheck} />
        <MetricCard label="Total Findings" value={stats.totalFindings} hint="All severities" icon={ClipboardList} />
        <MetricCard label="Critical Findings" value={stats.criticalFindings} hint="Highest severity" icon={AlertOctagon} tone="text-critical" />
        <MetricCard label="High Findings" value={stats.highFindings} hint="Priority attention" icon={AlertTriangle} tone="text-high" />
        <MetricCard label="Resolved Findings" value={stats.resolvedFindings} hint="Marked resolved" icon={CheckCircle2} tone="text-success" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Section title="Security Overview" description="Sample findings by severity">
          {pieData.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No findings yet" description="Run a module simulation to load sample findings." />
          ) : (
            <div className="grid items-center gap-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <div className="relative mx-auto h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={54} outerRadius={80} paddingAngle={3} stroke="var(--card)" strokeWidth={2}>
                      {pieData.map((d) => (
                        <Cell key={d.name} fill={SEVERITY_COLOR[d.name]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: "var(--foreground)" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-3xl font-semibold tabular-nums">{stats.totalFindings}</span>
                  <span className="text-[11px] text-muted-foreground">findings</span>
                </div>
              </div>
              <ul className="space-y-1.5">
                {SEVERITIES.map((s) => (
                  <li key={s}>
                    <Link
                      to="/findings"
                      search={{ severity: s }}
                      className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="size-2.5 shrink-0 rounded-full" style={{ background: SEVERITY_COLOR[s] }} aria-hidden />
                      <span className="text-foreground">{s}</span>
                      <span className="ml-auto h-1.5 w-20 overflow-hidden rounded-full bg-muted sm:w-24">
                        <span className="block h-full rounded-full" style={{ width: `${(counts[s] / Math.max(1, stats.totalFindings)) * 100}%`, background: SEVERITY_COLOR[s] }} />
                      </span>
                      <span className="w-6 text-right font-mono tabular-nums text-foreground">{counts[s]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Section>

        <Section title="Assessment Activity" description="Simulated assessment runs over time">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityData} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
                <YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelStyle={{ color: "var(--muted-foreground)" }} cursor={{ stroke: "var(--primary)", strokeOpacity: 0.3 }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }} />
                <Line type="monotone" dataKey="Findings recorded" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3, fill: "var(--primary)" }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="Assessments" stroke="var(--accent-2)" strokeWidth={2} dot={{ r: 3, fill: "var(--accent-2)" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Section>
      </div>

      <Section title="Module Overview" description="Five assessment modules">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {MODULE_ORDER.map((id) => {
            const def = MODULES[id];
            const Icon = MODULE_ICONS[id];
            const count = state.findings.filter((f) => f.module === id).length;
            return (
              <article key={id} className="lift flex flex-col rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-10 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <ModuleStatusBadge status={moduleStatus(id)} />
                </div>
                <h3 className="mt-3 text-base font-semibold">{def.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{def.summary}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  <span className="font-mono text-sm font-semibold text-foreground">{count}</span> sample findings
                </p>
                <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                  <Link to={def.route} aria-label={`View ${def.name} module`}>
                    View Module
                    <ArrowRight />
                  </Link>
                </Button>
              </article>
            );
          })}
        </div>
      </Section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Section
          title="Recent Findings"
          description="Latest fictional findings"
          className="xl:col-span-1"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/findings">View all</Link>
            </Button>
          }
        >
          <ul className="divide-y divide-border">
            {recentFindings.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => openFinding(f.id)}
                  className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md py-2.5 text-left transition-colors hover:bg-accent/40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">{f.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      <span className="font-mono">{f.id}</span> · {MODULES[f.module].shortName} · {formatDate(f.identifiedAt, state.settings.dateFormat)}
                    </span>
                  </span>
                  <SeverityBadge severity={f.severity} />
                </button>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Recent Activity" description="Simulated assessment events">
          <ul className="divide-y divide-border">
            {state.activity.slice(0, 6).map((e) => (
              <ActivityRow key={e.id} event={e} now={now} />
            ))}
          </ul>
        </Section>

        <Section title="Assessment Status" description="Status of each module">
          <ul className="space-y-2.5">
            {MODULE_ORDER.map((id) => {
              const Icon = MODULE_ICONS[id];
              return (
                <li key={id}>
                  <Link
                    to={MODULES[id].route}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 transition-colors hover:border-primary/35 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex min-w-0 items-center gap-2.5 text-sm text-foreground">
                      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                      <span className="truncate">{MODULES[id].name}</span>
                    </span>
                    <ModuleStatusBadge status={moduleStatus(id)} />
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4">
            {STATUSES.map((s) => (
              <div key={s} className="flex items-center justify-between gap-2 rounded-md bg-muted/40 px-2.5 py-1.5 text-xs">
                <span className="truncate text-muted-foreground">{s}</span>
                <span className="font-mono font-semibold text-foreground">{MODULE_ORDER.filter((id) => moduleStatus(id) === s).length}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Activity className="size-3.5" aria-hidden />
            Statuses update as simulations run and findings are verified.
          </p>
        </Section>
      </div>
    </div>
  );
}
