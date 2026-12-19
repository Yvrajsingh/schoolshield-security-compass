import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { MODULES } from "@/lib/netguardian/sample-data";
import { formatDateTime } from "@/lib/netguardian/format";
import { useWorkspace } from "@/lib/netguardian/store";
import type { FindingStatus, VerificationStatus } from "@/lib/netguardian/types";
import { DemoBadge, FindingStatusBadge, SeverityBadge, VerificationBadge } from "./badges";

export const FINDING_STATUSES: FindingStatus[] = ["Open", "In Progress", "Resolved", "Accepted Risk"];
export const VERIFICATION_STATUSES: VerificationStatus[] = ["Confirmed", "Requires Verification", "False Positive"];

const FindingDetailContext = createContext<(id: string) => void>(() => {});

export function useOpenFinding() {
  return useContext(FindingDetailContext);
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="mt-1.5 text-sm leading-relaxed text-foreground">{children}</div>
    </div>
  );
}

export function FindingDetailProvider({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { state, updateFinding } = useWorkspace();
  const finding = useMemo(() => state.findings.find((f) => f.id === openId) ?? null, [state.findings, openId]);
  const open = useCallback((id: string) => setOpenId(id), []);
  const fmt = state.settings.dateFormat;

  return (
    <FindingDetailContext.Provider value={open}>
      {children}
      <Sheet open={finding !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full overflow-y-auto border-border bg-popover sm:max-w-xl">
          {finding ? (
            <>
              <SheetHeader className="pr-6 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-primary">{finding.id}</span>
                  <DemoBadge label="Sample finding" />
                </div>
                <SheetTitle className="text-xl leading-snug">{finding.title}</SheetTitle>
                <SheetDescription>
                  {MODULES[finding.module].name} · Identified {formatDateTime(finding.identifiedAt, fmt)}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex flex-wrap gap-2">
                <SeverityBadge severity={finding.severity} />
                <FindingStatusBadge status={finding.status} />
                <VerificationBadge status={finding.verification} />
              </div>

              <div className="mt-5 grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="finding-status">Finding status</Label>
                  <Select
                    value={finding.status}
                    onValueChange={(v) => {
                      updateFinding(finding.id, { status: v as FindingStatus });
                      toast.success(`${finding.id} marked ${v}`);
                    }}
                  >
                    <SelectTrigger id="finding-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FINDING_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="finding-verification">Verification status</Label>
                  <Select
                    value={finding.verification}
                    onValueChange={(v) => {
                      updateFinding(finding.id, { verification: v as VerificationStatus });
                      toast.success(`${finding.id} verification set to ${v}`);
                    }}
                  >
                    <SelectTrigger id="finding-verification" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VERIFICATION_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mt-6 space-y-5 pb-6">
                <Block title="Description">{finding.description}</Block>
                <Block title="Affected asset">
                  <span className="font-mono text-[13px]">{finding.affectedAsset}</span>
                  <span className="ml-2 text-xs text-muted-foreground">(fictional)</span>
                </Block>
                <Block title="Evidence">
                  <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-warning">Sample evidence · not real</p>
                    <p className="mt-1.5 font-mono text-[13px] text-foreground">{finding.evidence}</p>
                  </div>
                </Block>
                <Block title="Potential impact">{finding.impact}</Block>
                <Block title="Remediation">
                  <div className="rounded-lg border border-success/25 bg-success/5 p-3">{finding.remediation}</div>
                </Block>
                <p className="text-xs text-muted-foreground">Last updated {formatDateTime(finding.updatedAt, fmt)}</p>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </FindingDetailContext.Provider>
  );
}
