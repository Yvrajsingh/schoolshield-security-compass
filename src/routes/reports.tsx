import { createFileRoute } from "@tanstack/react-router";
import { Download, Eye, FilePlus2, FileText, Layers, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DemoBadge, Pill } from "@/components/netguardian/badges";
import { MODULE_ICONS } from "@/components/netguardian/module-icons";
import { DataTable, Mono } from "@/components/netguardian/module-kit";
import { EmptyState, PageHeader, Section } from "@/components/netguardian/page";
import { ReportPreviewDialog, useReportDownload } from "@/components/netguardian/report-preview";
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
import { formatDateTime } from "@/lib/netguardian/format";
import { REPORT_TITLES, REPORT_TYPES, reportModules } from "@/lib/netguardian/report";
import { MODULES } from "@/lib/netguardian/sample-data";
import { useWorkspace } from "@/lib/netguardian/store";
import type { ReportRecord, ReportType } from "@/lib/netguardian/types";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports | NetGuardian" },
      { name: "description", content: "Generate, preview and download demonstration security assessment reports as PDF from simulated NetGuardian results." },
      { property: "og:title", content: "Reports | NetGuardian" },
      { property: "og:description", content: "Reporting centre for demonstration security assessment reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Reports,
});

const CONTENTS = ["Cover page", "Assessment date", "Assessment scope", "Executive summary", "Methodology", "Assessment results", "Findings", "Severity classification", "Evidence", "Potential impact", "Recommended remediation", "Limitations", "Conclusion"];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function Reports() {
  const { state, generateReport, deleteReport } = useWorkspace();
  const { busyId, download } = useReportDownload();
  const [generating, setGenerating] = useState<ReportType | null>(null);
  const [preview, setPreview] = useState<ReportRecord | null>(null);
  const [toDelete, setToDelete] = useState<ReportRecord | null>(null);
  const fmt = state.settings.dateFormat;

  const onGenerate = async (type: ReportType) => {
    setGenerating(type);
    await wait(600);
    const result = generateReport(type);
    setGenerating(null);
    if ("error" in result) {
      toast.error("Report not generated", { description: result.error });
      return;
    }
    toast.success(`${result.report.title} generated`, { description: `Saved to report history as ${result.report.id}.` });
  };

  return (
    <div>
      <PageHeader title="Reporting Centre" description="Generate, preview and download demonstration reports built from simulated results." icon={FileText} actions={<DemoBadge />} />

      <div className="mb-6 rounded-xl border border-warning/30 bg-warning/5 p-4 text-sm text-muted-foreground">
        <span className="font-semibold text-warning">Important: </span>
        reports contain fictional findings only. Every page is marked as demonstration data and must not be presented as an assessment of a real school.
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {REPORT_TYPES.map((type) => {
          const covered = reportModules(state, type);
          const available = covered.length > 0;
          const latest = state.reports.find((r) => r.type === type);
          const Icon = type === "combined" ? Layers : MODULE_ICONS[type];
          const count = state.findings.filter((f) => covered.includes(f.module)).length;
          return (
            <article key={type} className={type === "combined" ? "panel-accent animate-fade-up flex flex-col p-5" : "panel animate-fade-up flex flex-col p-5"}>
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                {available ? <Pill tone="success" dot>Data available</Pill> : <Pill tone="neutral">Simulation required</Pill>}
              </div>
              <h2 className="mt-3 text-base font-semibold">{REPORT_TITLES[type]}</h2>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">
                {available
                  ? type === "combined"
                    ? `Covers ${covered.length} of 5 modules: ${covered.map((m) => MODULES[m].shortName).join(", ")}. ${count} sample findings.`
                    : `${count} sample findings from the latest simulation.`
                  : type === "combined"
                    ? "Run at least one module simulation to enable this report."
                    : `Run the ${MODULES[type].name} simulation to enable this report.`}
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                {latest ? (
                  <>
                    Latest: <span className="font-mono text-foreground">{latest.id}</span> · {formatDateTime(latest.generatedAt, fmt)}
                  </>
                ) : (
                  "Not generated yet"
                )}
              </p>
              <div className="mt-4 grid gap-2">
                <Button onClick={() => void onGenerate(type)} disabled={generating !== null} aria-label={`Generate ${REPORT_TITLES[type]}`}>
                  {generating === type ? <Loader2 className="animate-spin" /> : <FilePlus2 />}
                  {generating === type ? "Generating" : "Generate Report"}
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" disabled={!latest} onClick={() => latest && setPreview(latest)} aria-label={`Preview ${REPORT_TITLES[type]}`}>
                    <Eye />
                    Preview Report
                  </Button>
                  <Button variant="outline" disabled={!latest || busyId === latest.id} onClick={() => latest && void download(latest)} aria-label={`Download ${REPORT_TITLES[type]} as PDF`}>
                    {latest && busyId === latest.id ? <Loader2 className="animate-spin" /> : <Download />}
                    Download PDF
                  </Button>
                </div>
                {!latest ? <p className="text-xs text-muted-foreground">Preview and download become available after generating.</p> : null}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <Section title="Report history" description="Demonstration reports generated in this browser">
          {state.reports.length === 0 ? (
            <EmptyState icon={FileText} title="No reports generated" description="Generate a report above and it will be listed here." />
          ) : (
            <DataTable
              rows={state.reports}
              rowKey={(r) => r.id}
              minWidth="min-w-[760px]"
              columns={[
                { header: "Report ID", cell: (r) => <Mono>{r.id}</Mono>, className: "whitespace-nowrap" },
                { header: "Report", cell: (r) => <span className="font-medium">{r.title}</span>, className: "min-w-52" },
                { header: "Generated", cell: (r) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(r.generatedAt, fmt)}</span> },
                { header: "Findings", cell: (r) => <Mono>{r.findingsCount}</Mono> },
                { header: "Generated by", cell: (r) => <span className="text-muted-foreground">{r.generatedBy}</span> },
                {
                  header: "Actions",
                  cell: (r) => (
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label={`Preview ${r.id}`} onClick={() => setPreview(r)}>
                        <Eye />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Download ${r.id} as PDF`} disabled={busyId === r.id} onClick={() => void download(r)}>
                        {busyId === r.id ? <Loader2 className="animate-spin" /> : <Download />}
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Delete ${r.id}`} className="text-critical hover:text-critical" onClick={() => setToDelete(r)}>
                        <Trash2 />
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </Section>

        <Section title="Report contents" description="Sections in every report" demo={false}>
          <ol className="space-y-1.5 text-sm">
            {CONTENTS.map((c, i) => (
              <li key={c} className="flex items-center gap-2.5 text-muted-foreground">
                <span className="w-5 text-right font-mono text-xs text-primary">{i + 1}</span>
                <span className="text-foreground">{c}</span>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      <ReportPreviewDialog report={preview} onClose={() => setPreview(null)} />

      <AlertDialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete report {toDelete?.id}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the report from the history in this browser. You can generate it again at any time.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!toDelete) return;
                deleteReport(toDelete.id);
                toast.success(`Report ${toDelete.id} deleted`);
                setToDelete(null);
              }}
            >
              Delete report
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
