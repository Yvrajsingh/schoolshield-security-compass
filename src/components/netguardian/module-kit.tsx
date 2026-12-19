import { Link } from "@tanstack/react-router";
import { CheckCircle2, ClipboardList, History, Lightbulb, Loader2, Play, ShieldAlert, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatDateTime } from "@/lib/netguardian/format";
import { MODULES } from "@/lib/netguardian/sample-data";
import { useWorkspace } from "@/lib/netguardian/store";
import type { ModuleId } from "@/lib/netguardian/types";
import { cn } from "@/lib/utils";
import { FindingStatusBadge, ModuleStatusBadge, OutcomeBadge, Pill, PriorityBadge, SeverityBadge, VerificationBadge } from "./badges";
import { useOpenFinding } from "./finding-detail";
import { EmptyState, PageHeader, Section } from "./page";
import { MODULE_ICONS } from "./module-icons";

/* ------------------------------ Data table ------------------------------ */

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T>({ columns, rows, rowKey, onRowClick, minWidth = "min-w-[640px]" }: { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string; onRowClick?: (row: T) => void; minWidth?: string }) {
  return (
    <div className="-mx-4 overflow-x-auto sm:-mx-5">
      <Table className={minWidth}>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((c) => (
              <TableHead key={c.header} className={cn("h-9 whitespace-nowrap px-4 text-xs uppercase tracking-wider text-muted-foreground first:pl-4 sm:first:pl-5", c.className)}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={rowKey(row)}
              className={cn("transition-colors hover:bg-accent/40", onRowClick && "cursor-pointer")}
              {...(onRowClick ? { onClick: () => onRowClick(row) } : {})}
            >
              {columns.map((c) => (
                <TableCell key={c.header} className={cn("px-4 py-3 align-middle first:pl-4 sm:first:pl-5", c.className)}>
                  {c.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function Mono({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[13px] text-foreground">{children}</span>;
}

export function StateTag({ value }: { value: string }) {
  const good = ["Current", "Up to date", "Enabled", "Supported", "Yes", "Managed"];
  const bad = ["End of support", "Unsupported", "Disabled", "Significantly behind", "No", "Not approved"];
  const tone = good.includes(value) ? "success" : bad.includes(value) ? "critical" : value === "Not applicable" || value === "Unknown" ? "neutral" : "warning";
  return <Pill tone={tone}>{value}</Pill>;
}

export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-foreground">{value}</div>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/* --------------------------- Module page pieces --------------------------- */

export function ModuleHeader({ module }: { module: ModuleId }) {
  const def = MODULES[module];
  const { moduleStatus } = useWorkspace();
  return <PageHeader title={def.name} description={def.description} icon={MODULE_ICONS[module]} actions={<ModuleStatusBadge status={moduleStatus(module)} />} />;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

export function SimulationPanel({ module, urlInput = false }: { module: ModuleId; urlInput?: boolean }) {
  const def = MODULES[module];
  const { state, running, runSimulation, moduleStatus } = useWorkspace();
  const [target, setTarget] = useState(urlInput ? state.modules[module].target : def.defaultTarget);
  const [authorised, setAuthorised] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const isRunning = running?.module === module;
  const busyElsewhere = running !== null && !isRunning;
  const assessed = state.modules[module].lastSessionId !== null;

  const start = async () => {
    const result = await runSimulation(module, target);
    if (!result) {
      toast.error("Another simulation is already running. Wait for it to finish.");
      return;
    }
    toast.success(`${def.name} simulation complete`, {
      description:
        result.added > 0
          ? `${result.added} sample findings added. Recorded as ${result.session.id}.`
          : `No new sample findings. Recorded as ${result.session.id}.`,
    });
  };

  const onStart = () => {
    if (urlInput && !isHttpUrl(target.trim())) {
      setError("Enter a full website address starting with http:// or https://");
      return;
    }
    if (!authorised) {
      setError("Confirm the scope and authorisation statement before starting.");
      return;
    }
    setError(null);
    if (assessed) setConfirmOpen(true);
    else void start();
  };

  return (
    <section className="panel-accent animate-fade-up mb-6 p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0 space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/5 p-3.5">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-foreground">Scope and authorisation notice</p>
              <p className="mt-1 leading-relaxed text-muted-foreground">
                Security assessments must only be carried out on systems you are authorised to assess, within an agreed scope. This prototype runs in simulation mode: it never contacts or scans any system, and the results are fixed fictional samples.
              </p>
            </div>
          </div>

          {urlInput ? (
            <div className="space-y-1.5">
              <Label htmlFor={`${module}-target`}>Website URL</Label>
              <Input
                id={`${module}-target`}
                type="url"
                inputMode="url"
                value={target}
                disabled={isRunning}
                placeholder="https://www.example-school.example"
                onChange={(e) => {
                  setTarget(e.target.value);
                  setError(null);
                }}
                aria-describedby={`${module}-target-hint`}
              />
              <p id={`${module}-target-hint`} className="text-xs text-muted-foreground">
                Recorded as a label only. No request is sent to this address, and sample results always refer to the fictional northfield-academy.example sites.
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-medium text-muted-foreground">Assessment scope</p>
              <p className="mt-1 font-mono text-[13px] text-foreground">{def.defaultTarget}</p>
            </div>
          )}

          <div className="flex items-start gap-2.5">
            <Checkbox
              id={`${module}-authorised`}
              checked={authorised}
              disabled={isRunning}
              onCheckedChange={(v) => {
                setAuthorised(v === true);
                setError(null);
              }}
              className="mt-0.5"
            />
            <Label htmlFor={`${module}-authorised`} className="text-sm font-normal leading-relaxed text-foreground">
              I understand this is a simulation using fictional data and that real assessments require written authorisation.
            </Label>
          </div>
          {error ? (
            <p role="alert" className="text-sm text-critical">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-border bg-background/50 p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">Assessment status</p>
              <ModuleStatusBadge status={moduleStatus(module)} />
            </div>
            {isRunning && running ? (
              <div className="mt-4" role="status" aria-live="polite">
                <Progress value={(running.step / running.total) * 100} className="h-1.5" />
                <p className="mt-2 text-xs text-muted-foreground">
                  Loading sample result {running.step} of {running.total}: <span className="text-foreground">{running.label}</span>
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                {assessed
                  ? `Sample results loaded. ${def.categories.length} categories reviewed.`
                  : `Not started. The simulation loads ${def.categories.length} category results and ${def.findings.length} sample findings.`}
              </p>
            )}
          </div>
          <Button onClick={onStart} disabled={isRunning || busyElsewhere} size="lg" className="w-full px-4">
            {isRunning ? <Loader2 className="animate-spin" /> : <Play />}
            {isRunning ? "Simulation running" : busyElsewhere ? "Another simulation is running" : assessed ? "Run Simulation Again" : "Start Simulation"}
          </Button>
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Run the {def.name} simulation again?</AlertDialogTitle>
            <AlertDialogDescription>
              A new record is added to Assessment History. Existing sample findings and any status changes you made are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void start()}>Run simulation</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

export function ModuleOverview({ module }: { module: ModuleId }) {
  const { state, moduleStatus } = useWorkspace();
  const def = MODULES[module];
  const assessed = state.modules[module].lastSessionId !== null;
  const findings = state.findings.filter((f) => f.module === module);
  const open = findings.filter((f) => f.status === "Open" || f.status === "In Progress").length;
  const attention = def.categories.filter((c) => c.outcome === "Needs Attention" || c.outcome === "Not Satisfactory").length;
  const last = state.sessions.find((s) => s.id === state.modules[module].lastSessionId);
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile label="Assessment status" value={<ModuleStatusBadge status={moduleStatus(module)} />} hint={last ? `Last run ${formatDate(last.date, state.settings.dateFormat)}` : "No simulation run yet"} />
      <StatTile label="Categories reviewed" value={assessed ? `${def.categories.length}/${def.categories.length}` : `0/${def.categories.length}`} hint={assessed ? `${attention} need attention` : "Awaiting simulation"} />
      <StatTile label="Sample findings" value={findings.length} hint={assessed ? `${open} open or in progress` : "Awaiting simulation"} />
      <StatTile label="Critical and High" value={findings.filter((f) => f.severity === "Critical" || f.severity === "High").length} hint="Simulated data" />
    </div>
  );
}

export function CategoryList({ module, title = "Assessment categories" }: { module: ModuleId; title?: string }) {
  const { state } = useWorkspace();
  const def = MODULES[module];
  const assessed = state.modules[module].lastSessionId !== null;
  return (
    <Section title={title} description={assessed ? "Sample outcomes from the latest simulation" : "Outcomes appear after the simulation is run"} demo={assessed}>
      <ul className="grid gap-3 md:grid-cols-2">
        {def.categories.map((c) => (
          <li key={c.id} className="rounded-xl border border-border bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="min-w-0 text-sm font-semibold text-foreground">{c.name}</p>
              {assessed ? <OutcomeBadge outcome={c.outcome} /> : <Pill tone="neutral">Not assessed</Pill>}
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">{c.description}</p>
            {assessed ? <p className="mt-2.5 border-t border-border pt-2.5 text-sm text-foreground">{c.observation}</p> : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ModuleFindings({ module, title = "Sample findings" }: { module: ModuleId; title?: string }) {
  const { state } = useWorkspace();
  const openFinding = useOpenFinding();
  const findings = state.findings.filter((f) => f.module === module);
  return (
    <Section
      title={title}
      description="Fictional findings loaded by the simulation. Select a row for details."
      action={
        findings.length > 0 ? (
          <Button asChild variant="outline" size="sm">
            <Link to="/findings" search={{ module }}>
              Manage in Findings
              <ChevronRight />
            </Link>
          </Button>
        ) : null
      }
    >
      {findings.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No sample findings yet" description="Start the simulation above to load this module's sample findings." />
      ) : (
        <DataTable
          rows={findings}
          rowKey={(f) => f.id}
          onRowClick={(f) => openFinding(f.id)}
          columns={[
            { header: "Finding ID", cell: (f) => <Mono>{f.id}</Mono>, className: "whitespace-nowrap" },
            {
              header: "Finding",
              cell: (f) => (
                <button type="button" className="cursor-pointer text-left font-medium text-foreground hover:text-primary focus-visible:outline-hidden focus-visible:underline" onClick={(e) => { e.stopPropagation(); openFinding(f.id); }}>
                  {f.title}
                </button>
              ),
              className: "min-w-56",
            },
            { header: "Severity", cell: (f) => <SeverityBadge severity={f.severity} /> },
            { header: "Status", cell: (f) => <FindingStatusBadge status={f.status} /> },
            { header: "Verification", cell: (f) => <VerificationBadge status={f.verification} /> },
          ]}
        />
      )}
    </Section>
  );
}

export function Recommendations({ module }: { module: ModuleId }) {
  const { state } = useWorkspace();
  const assessed = state.modules[module].lastSessionId !== null;
  return (
    <Section title="Remediation recommendations" description="General good-practice guidance linked to the sample results">
      {!assessed ? (
        <EmptyState icon={Lightbulb} title="Recommendations appear after a simulation" description="Run the simulation to see the recommendations that accompany this module's sample results." />
      ) : (
        <ol className="space-y-3">
          {MODULES[module].recommendations.map((r, i) => (
            <li key={r.title} className="flex gap-3 rounded-xl border border-border bg-surface p-4">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">{i + 1}</span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">{r.title}</p>
                  <PriorityBadge priority={r.priority} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{r.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}

export function ModuleHistory({ module }: { module: ModuleId }) {
  const { state } = useWorkspace();
  const sessions = state.sessions.filter((s) => s.module === module);
  return (
    <Section
      title="Assessment history"
      description="Simulated runs of this module"
      action={
        <Button asChild variant="outline" size="sm">
          <Link to="/history" search={{ module }}>
            Full history
            <ChevronRight />
          </Link>
        </Button>
      }
    >
      {sessions.length === 0 ? (
        <EmptyState icon={History} title="No assessments recorded" description="Each simulation run is recorded here and in Assessment History." />
      ) : (
        <ul className="divide-y divide-border">
          {sessions.slice(0, 5).map((s) => (
            <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
                  <Mono>{s.id}</Mono>
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {formatDateTime(s.date, state.settings.dateFormat)} · {s.findingsCount} sample findings
                </p>
              </div>
              <ModuleStatusBadge status={s.status} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function ModuleResults({ module, categoriesTitle, findingsTitle }: { module: ModuleId; categoriesTitle?: string; findingsTitle?: string }) {
  return (
    <div className="space-y-6">
      <CategoryList module={module} {...(categoriesTitle ? { title: categoriesTitle } : {})} />
      <ModuleFindings module={module} {...(findingsTitle ? { title: findingsTitle } : {})} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Recommendations module={module} />
        <ModuleHistory module={module} />
      </div>
    </div>
  );
}
