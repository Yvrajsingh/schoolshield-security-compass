import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ClipboardList, Eye, Search, X } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { DemoBadge, FindingStatusBadge, SeverityBadge, VerificationBadge } from "@/components/netguardian/badges";
import { FINDING_STATUSES, useOpenFinding } from "@/components/netguardian/finding-detail";
import { DataTable, Mono } from "@/components/netguardian/module-kit";
import { EmptyState, PageHeader } from "@/components/netguardian/page";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/netguardian/format";
import { SEVERITIES } from "@/lib/netguardian/report";
import { MODULES, MODULE_ORDER } from "@/lib/netguardian/sample-data";
import { useWorkspace } from "@/lib/netguardian/store";
import type { Finding, FindingStatus } from "@/lib/netguardian/types";

const searchSchema = z.object({
  q: z.string().optional(),
  severity: z.string().optional(),
  module: z.string().optional(),
  status: z.string().optional(),
  sort: z.string().optional(),
});

export const Route = createFileRoute("/findings")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Findings | NetGuardian" },
      { name: "description", content: "Search, filter, sort and update fictional sample findings across all NetGuardian assessment modules." },
      { property: "og:title", content: "Findings | NetGuardian" },
      { property: "og:description", content: "Findings management centre for simulated security assessment results." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Findings,
});

const SORTS = [
  { value: "severity", label: "Severity, highest first" },
  { value: "newest", label: "Date identified, newest" },
  { value: "oldest", label: "Date identified, oldest" },
  { value: "id", label: "Finding ID" },
  { value: "status", label: "Status" },
] as const;

function sortFindings(list: Finding[], sort: string): Finding[] {
  const sev = (f: Finding) => SEVERITIES.indexOf(f.severity);
  const out = [...list];
  switch (sort) {
    case "newest":
      return out.sort((a, b) => b.identifiedAt.localeCompare(a.identifiedAt) || a.id.localeCompare(b.id));
    case "oldest":
      return out.sort((a, b) => a.identifiedAt.localeCompare(b.identifiedAt) || a.id.localeCompare(b.id));
    case "id":
      return out.sort((a, b) => a.id.localeCompare(b.id));
    case "status":
      return out.sort((a, b) => FINDING_STATUSES.indexOf(a.status) - FINDING_STATUSES.indexOf(b.status) || sev(a) - sev(b));
    default:
      return out.sort((a, b) => sev(a) - sev(b) || a.id.localeCompare(b.id));
  }
}

function StatusMenu({ finding }: { finding: Finding }) {
  const { updateFinding } = useWorkspace();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Update status of ${finding.id}`} onClick={(e) => e.stopPropagation()}>
          Status
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuLabel>Set status</DropdownMenuLabel>
        {FINDING_STATUSES.map((s: FindingStatus) => (
          <DropdownMenuItem
            key={s}
            disabled={s === finding.status}
            onSelect={() => {
              updateFinding(finding.id, { status: s });
              toast.success(`${finding.id} marked ${s}`);
            }}
          >
            {s}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Findings() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state } = useWorkspace();
  const openFinding = useOpenFinding();
  const fmt = state.settings.dateFormat;

  const q = search.q ?? "";
  const severity = search.severity ?? "all";
  const module = search.module ?? "all";
  const status = search.status ?? "all";
  const sort = search.sort ?? "severity";

  const set = (patch: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const pick = (v: string) => (v === "all" ? undefined : v);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = state.findings.filter(
      (f) =>
        (severity === "all" || f.severity === severity) &&
        (module === "all" || f.module === module) &&
        (status === "all" || f.status === status) &&
        (needle === "" || `${f.id} ${f.title} ${f.affectedAsset} ${f.description}`.toLowerCase().includes(needle)),
    );
    return sortFindings(filtered, sort);
  }, [state.findings, q, severity, module, status, sort]);

  const filtersActive = q !== "" || severity !== "all" || module !== "all" || status !== "all";

  return (
    <div>
      <PageHeader title="Findings" description="Review, verify and track sample findings from every module." icon={ClipboardList} actions={<DemoBadge label="Sample findings" />} />

      <section className="panel animate-fade-up">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
          <div className="relative sm:col-span-2 xl:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input aria-label="Search findings" placeholder="Search by ID, title or asset" value={q} onChange={(e) => set({ q: e.target.value || undefined })} className="pl-9" />
          </div>
          <Select value={severity} onValueChange={(v) => set({ severity: pick(v) })}>
            <SelectTrigger aria-label="Filter by severity"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              {SEVERITIES.map((s) => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={module} onValueChange={(v) => set({ module: pick(v) })}>
            <SelectTrigger aria-label="Filter by module"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All modules</SelectItem>
              {MODULE_ORDER.map((id) => (<SelectItem key={id} value={id}>{MODULES[id].name}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={(v) => set({ status: pick(v) })}>
            <SelectTrigger aria-label="Filter by status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {FINDING_STATUSES.map((s) => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => set({ sort: v === "severity" ? undefined : v })}>
            <SelectTrigger aria-label="Sort findings"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (<SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm sm:px-5">
          <p className="text-muted-foreground" aria-live="polite">
            Showing <span className="font-semibold text-foreground">{results.length}</span> of {state.findings.length} sample findings
          </p>
          {filtersActive ? (
            <Button variant="ghost" size="sm" onClick={() => set({ q: undefined, severity: undefined, module: undefined, status: undefined })}>
              <X />
              Clear filters
            </Button>
          ) : null}
        </div>

        <div className="px-4 pb-4 sm:px-5 sm:pb-5">
          {results.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={state.findings.length === 0 ? "No findings recorded" : "No findings match these filters"}
              description={state.findings.length === 0 ? "Run a module simulation to load sample findings." : "Change or clear the filters to see more sample findings."}
            />
          ) : (
            <>
              <div className="hidden lg:block">
                <DataTable
                  rows={results}
                  rowKey={(f) => f.id}
                  onRowClick={(f) => openFinding(f.id)}
                  minWidth="min-w-[1040px]"
                  columns={[
                    { header: "Finding ID", cell: (f) => <Mono>{f.id}</Mono>, className: "whitespace-nowrap" },
                    { header: "Finding Title", cell: (f) => <span className="font-medium text-foreground">{f.title}</span>, className: "min-w-64" },
                    { header: "Module", cell: (f) => <span className="text-muted-foreground">{MODULES[f.module].shortName}</span> },
                    { header: "Severity", cell: (f) => <SeverityBadge severity={f.severity} /> },
                    { header: "Status", cell: (f) => <FindingStatusBadge status={f.status} /> },
                    { header: "Date Identified", cell: (f) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(f.identifiedAt, fmt)}</span> },
                    { header: "Verification Status", cell: (f) => <VerificationBadge status={f.verification} /> },
                    {
                      header: "Actions",
                      cell: (f) => (
                        <div className="flex items-center gap-1.5">
                          <Button variant="ghost" size="sm" aria-label={`View details of ${f.id}`} onClick={(e) => { e.stopPropagation(); openFinding(f.id); }}>
                            <Eye />
                            Details
                          </Button>
                          <StatusMenu finding={f} />
                        </div>
                      ),
                    },
                  ]}
                />
              </div>
              <ul className="space-y-3 lg:hidden">
                {results.map((f) => (
                  <li key={f.id} className="rounded-xl border border-border bg-surface p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Mono>{f.id}</Mono>
                      <SeverityBadge severity={f.severity} />
                    </div>
                    <p className="mt-2 text-sm font-semibold text-foreground">{f.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {MODULES[f.module].name} · Identified {formatDate(f.identifiedAt, fmt)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <FindingStatusBadge status={f.status} />
                      <VerificationBadge status={f.verification} />
                    </div>
                    <div className="mt-3 flex gap-2 border-t border-border pt-3">
                      <Button variant="outline" size="sm" className="flex-1" aria-label={`View details of ${f.id}`} onClick={() => openFinding(f.id)}>
                        <Eye />
                        Details
                      </Button>
                      <StatusMenu finding={f} />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
