import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Eye, FileText, History as HistoryIcon, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { z } from "zod";

import { DemoBadge, ModuleStatusBadge, OutcomeBadge, Pill } from "@/components/netguardian/badges";
import { DataTable, Mono } from "@/components/netguardian/module-kit";
import { EmptyState, PageHeader } from "@/components/netguardian/page";
import { ReportPreviewDialog } from "@/components/netguardian/report-preview";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { reportForSession } from "@/lib/netguardian/engine";
import { formatDate, formatDateTime } from "@/lib/netguardian/format";
import { MODULES, MODULE_ORDER } from "@/lib/netguardian/sample-data";
import { useWorkspace } from "@/lib/netguardian/store";
import type { AssessmentSession, ReportRecord } from "@/lib/netguardian/types";

const searchSchema = z.object({
  q: z.string().optional(),
  module: z.string().optional(),
  status: z.string().optional(),
});

export const Route = createFileRoute("/history")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Assessment History | NetGuardian" },
      { name: "description", content: "Browse simulated assessment records by module, date and status, with report availability for each run." },
      { property: "og:title", content: "Assessment History | NetGuardian" },
      { property: "og:description", content: "History of simulated NetGuardian assessments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssessmentHistory,
});

function AssessmentHistory() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { state } = useWorkspace();
  const [detail, setDetail] = useState<AssessmentSession | null>(null);
  const [preview, setPreview] = useState<ReportRecord | null>(null);
  const fmt = state.settings.dateFormat;

  const q = search.q ?? "";
  const module = search.module ?? "all";
  const status = search.status ?? "all";
  const set = (patch: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const pick = (v: string) => (v === "all" ? undefined : v);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return state.sessions.filter(
      (s) =>
        (module === "all" || s.module === module) &&
        (status === "all" || s.status === status) &&
        (needle === "" || `${s.id} ${MODULES[s.module].name} ${s.type} ${s.target}`.toLowerCase().includes(needle)),
    );
  }, [state.sessions, q, module, status]);

  const filtersActive = q !== "" || module !== "all" || status !== "all";
  const detailReport = detail ? reportForSession(state, detail) : undefined;

  const ReportCell = ({ session }: { session: AssessmentSession }) => {
    const report = reportForSession(state, session);
    return report ? (
      <Pill tone="success" dot>Available</Pill>
    ) : (
      <Pill tone="neutral">Not generated</Pill>
    );
  };

  return (
    <div>
      <PageHeader title="Assessment History" description="Every simulated assessment run, newest first." icon={HistoryIcon} actions={<DemoBadge />} />

      <section className="panel animate-fade-up">
        <div className="grid gap-3 border-b border-border p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input aria-label="Search assessments" placeholder="Search by ID, module or scope" value={q} onChange={(e) => set({ q: e.target.value || undefined })} className="pl-9" />
          </div>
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
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Requires Review">Requires Review</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm sm:px-5">
          <p className="text-muted-foreground" aria-live="polite">
            Showing <span className="font-semibold text-foreground">{results.length}</span> of {state.sessions.length} simulated assessments
          </p>
          {filtersActive ? (
            <Button variant="ghost" size="sm" onClick={() => set({ q: undefined, module: undefined, status: undefined })}>
              <X />
              Clear filters
            </Button>
          ) : null}
        </div>

        <div className="px-4 pb-4 sm:px-5 sm:pb-5">
          {results.length === 0 ? (
            <EmptyState icon={HistoryIcon} title="No assessments match these filters" description="Change or clear the filters, or run a module simulation to add a record." />
          ) : (
            <>
              <div className="hidden md:block">
                <DataTable
                  rows={results}
                  rowKey={(s) => s.id}
                  onRowClick={setDetail}
                  minWidth="min-w-[920px]"
                  columns={[
                    { header: "Assessment ID", cell: (s) => <Mono>{s.id}</Mono>, className: "whitespace-nowrap" },
                    { header: "Module", cell: (s) => <span className="font-medium">{MODULES[s.module].name}</span> },
                    { header: "Assessment Date", cell: (s) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(s.date, fmt)}</span> },
                    { header: "Assessment Type", cell: (s) => <span className="text-muted-foreground">{s.type}</span>, className: "min-w-48" },
                    { header: "Status", cell: (s) => <ModuleStatusBadge status={s.status} /> },
                    { header: "Findings", cell: (s) => <Mono>{s.findingsCount}</Mono> },
                    { header: "Report", cell: (s) => <ReportCell session={s} /> },
                    {
                      header: "Actions",
                      cell: (s) => (
                        <Button variant="ghost" size="sm" aria-label={`View details of ${s.id}`} onClick={(e) => { e.stopPropagation(); setDetail(s); }}>
                          <Eye />
                          Details
                        </Button>
                      ),
                    },
                  ]}
                />
              </div>
              <ul className="space-y-3 md:hidden">
                {results.map((s) => (
                  <li key={s.id} className="rounded-xl border border-border bg-surface p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Mono>{s.id}</Mono>
                      <ModuleStatusBadge status={s.status} />
                    </div>
                    <p className="mt-2 text-sm font-semibold text-foreground">{MODULES[s.module].name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(s.date, fmt)} · {s.type}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span><span className="font-mono text-foreground">{s.findingsCount}</span> findings</span>
                      <span aria-hidden>·</span>
                      <span>Report:</span>
                      <ReportCell session={s} />
                    </div>
                    <Button variant="outline" size="sm" className="mt-3 w-full" aria-label={`View details of ${s.id}`} onClick={() => setDetail(s)}>
                      <Eye />
                      Details
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <Dialog open={detail !== null} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-h-[90dvh] w-[calc(100vw-1.5rem)] max-w-2xl overflow-y-auto">
          {detail ? (
            <>
              <DialogHeader className="text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-primary">{detail.id}</span>
                  <DemoBadge />
                </div>
                <DialogTitle>{MODULES[detail.module].name} assessment</DialogTitle>
                <DialogDescription>{detail.type}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">Assessment date</dt>
                  <dd className="mt-0.5">{formatDateTime(detail.date, fmt)}</dd>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">Status</dt>
                  <dd className="mt-1"><ModuleStatusBadge status={detail.status} /></dd>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">Findings count</dt>
                  <dd className="mt-0.5 font-mono">{detail.findingsCount}</dd>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">Report</dt>
                  <dd className="mt-1">{detailReport ? <Pill tone="success" dot>{detailReport.id}</Pill> : <Pill tone="neutral">Not generated</Pill>}</dd>
                </div>
                <div className="col-span-2 rounded-lg border border-border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">Scope (not contacted in simulation mode)</dt>
                  <dd className="mt-0.5 break-all font-mono text-[13px]">{detail.target}</dd>
                </div>
              </dl>
              <div>
                <h3 className="font-sans text-sm font-semibold">Categories reviewed ({detail.categoriesReviewed})</h3>
                <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
                  {MODULES[detail.module].categories.map((c) => (
                    <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2 text-sm">
                      <span className="min-w-0 truncate">{c.name}</span>
                      <OutcomeBadge outcome={c.outcome} />
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-muted-foreground">Sample outcomes recorded on {formatDate(detail.date, fmt)}. Fictional data.</p>
              </div>
              <DialogFooter className="gap-2">
                {detailReport ? (
                  <Button variant="outline" onClick={() => { setPreview(detailReport); setDetail(null); }}>
                    <FileText />
                    Preview report
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <Link to="/reports">
                      <FileText />
                      Generate a report
                    </Link>
                  </Button>
                )}
                <Button asChild>
                  <Link to={MODULES[detail.module].route}>
                    Open module
                    <ArrowRight />
                  </Link>
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ReportPreviewDialog report={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
