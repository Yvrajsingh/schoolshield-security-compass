import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDateTime } from "@/lib/netguardian/format";
import { buildReportPdf, downloadBlob } from "@/lib/netguardian/report-pdf";
import type { ReportRecord } from "@/lib/netguardian/types";
import { DemoBadge } from "./badges";

export function useReportDownload() {
  const [busyId, setBusyId] = useState<string | null>(null);
  const download = async (report: ReportRecord) => {
    setBusyId(report.id);
    try {
      const blob = await buildReportPdf(report.document);
      downloadBlob(blob, `${report.id}-${report.title.replace(/\s+/g, "-")}-DEMO.pdf`);
      toast.success(`${report.id} downloaded as PDF`);
    } catch {
      toast.error("The PDF could not be created. Try again.");
    } finally {
      setBusyId(null);
    }
  };
  return { busyId, download };
}

export function ReportPreviewDialog({ report, onClose }: { report: ReportRecord | null; onClose: () => void }) {
  const { busyId, download } = useReportDownload();
  return (
    <Dialog open={report !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-4xl flex-col gap-0 p-0">
        {report ? (
          <>
            <DialogHeader className="border-b border-border px-5 py-4 pr-12 text-left">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-primary">{report.id}</span>
                <DemoBadge />
              </div>
              <DialogTitle>{report.title}</DialogTitle>
              <DialogDescription>Preview of the report contents. Generated {formatDateTime(report.generatedAt)}.</DialogDescription>
            </DialogHeader>
            <div className="min-h-0 flex-1 overflow-y-auto bg-background p-3 sm:p-6">
              <article className="mx-auto max-w-3xl rounded-lg bg-foreground p-5 text-background shadow-xl sm:p-10">
                <div className="rounded-lg bg-background p-6 text-foreground sm:p-8">
                  <p className="font-mono text-xs font-semibold tracking-widest text-primary">NETGUARDIAN</p>
                  <h3 className="mt-3 text-2xl font-semibold sm:text-3xl">{report.document.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{report.document.subtitle}</p>
                  <dl className="mt-5 space-y-1 text-sm">
                    <div><dt className="inline text-muted-foreground">Organisation: </dt><dd className="inline">{report.document.organisation}</dd></div>
                    <div><dt className="inline text-muted-foreground">Report ID: </dt><dd className="inline">{report.document.reportId}</dd></div>
                    <div><dt className="inline text-muted-foreground">Generated: </dt><dd className="inline">{formatDateTime(report.document.generatedAt)}</dd></div>
                  </dl>
                  <p className="mt-5 rounded-md border border-warning/40 p-3 text-xs text-warning">
                    DEMONSTRATION DATA. Every finding in this report is fictional and does not describe actual vulnerabilities at any school.
                  </p>
                </div>
                {report.document.sections.map((s) => (
                  <section key={s.heading} className="mt-8">
                    <h4 className="border-b-2 border-primary pb-1 font-display text-lg font-semibold">{s.heading}</h4>
                    {s.paragraphs?.map((p) => (
                      <p key={p} className="mt-3 text-sm leading-relaxed opacity-80">{p}</p>
                    ))}
                    {s.bullets ? (
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm opacity-80">
                        {s.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    ) : null}
                    {s.table ? (
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                          <thead>
                            <tr className="bg-background text-foreground">
                              {s.table.head.map((h) => (
                                <th key={h} className="px-2.5 py-2 font-semibold">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {s.table.rows.map((row, i) => (
                              <tr key={i} className="border-b border-background/15 align-top">
                                {row.map((cell, j) => (
                                  <td key={j} className="whitespace-pre-line px-2.5 py-2">{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                  </section>
                ))}
              </article>
            </div>
            <DialogFooter className="border-t border-border px-5 py-3">
              <Button variant="outline" onClick={onClose}>Close</Button>
              <Button onClick={() => void download(report)} disabled={busyId === report.id}>
                {busyId === report.id ? <Loader2 className="animate-spin" /> : <Download />}
                Download PDF
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
