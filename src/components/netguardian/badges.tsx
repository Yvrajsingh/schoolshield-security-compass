import { FlaskConical } from "lucide-react";

import { cn } from "@/lib/utils";
import { DEMO_LABEL } from "@/lib/netguardian/sample-data";
import type { CategoryOutcome, FindingStatus, ModuleStatus, Priority, Severity, VerificationStatus } from "@/lib/netguardian/types";

export type Tone = "critical" | "high" | "warning" | "primary" | "success" | "accent" | "neutral";

const TONES: Record<Tone, string> = {
  critical: "border-critical/35 bg-critical/12 text-critical",
  high: "border-high/35 bg-high/12 text-high",
  warning: "border-warning/35 bg-warning/12 text-warning",
  primary: "border-primary/35 bg-primary/10 text-primary",
  success: "border-success/35 bg-success/12 text-success",
  accent: "border-accent-2/45 bg-accent-2/15 text-foreground",
  neutral: "border-border bg-muted/60 text-muted-foreground",
};

export function Pill({ tone, children, className, dot }: { tone: Tone; children: React.ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium", TONES[tone], className)}>
      {dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  );
}

export const SEVERITY_TONE: Record<Severity, Tone> = {
  Critical: "critical",
  High: "high",
  Medium: "warning",
  Low: "primary",
  Informational: "neutral",
};

export const SEVERITY_COLOR: Record<Severity, string> = {
  Critical: "var(--critical)",
  High: "var(--high)",
  Medium: "var(--warning)",
  Low: "var(--low)",
  Informational: "var(--info)",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <Pill tone={SEVERITY_TONE[severity]} dot>
      {severity}
    </Pill>
  );
}

const STATUS_TONE: Record<FindingStatus, Tone> = {
  Open: "critical",
  "In Progress": "warning",
  Resolved: "success",
  "Accepted Risk": "accent",
};
export function FindingStatusBadge({ status }: { status: FindingStatus }) {
  return <Pill tone={STATUS_TONE[status]}>{status}</Pill>;
}

const VERIFICATION_TONE: Record<VerificationStatus, Tone> = {
  Confirmed: "success",
  "Requires Verification": "warning",
  "False Positive": "neutral",
};
export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return <Pill tone={VERIFICATION_TONE[status]}>{status}</Pill>;
}

const MODULE_STATUS_TONE: Record<ModuleStatus, Tone> = {
  "Not Started": "neutral",
  "In Progress": "primary",
  Completed: "success",
  "Requires Review": "warning",
};
export function ModuleStatusBadge({ status }: { status: ModuleStatus }) {
  return (
    <Pill tone={MODULE_STATUS_TONE[status]} dot>
      {status}
    </Pill>
  );
}

const OUTCOME_TONE: Record<CategoryOutcome, Tone> = {
  Satisfactory: "success",
  "Needs Attention": "warning",
  "Not Satisfactory": "critical",
  Observation: "primary",
};
export function OutcomeBadge({ outcome }: { outcome: CategoryOutcome }) {
  return <Pill tone={OUTCOME_TONE[outcome]}>{outcome}</Pill>;
}

const PRIORITY_TONE: Record<Priority, Tone> = { Immediate: "critical", Planned: "warning", Advisory: "primary" };
export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Pill tone={PRIORITY_TONE[priority]}>{priority}</Pill>;
}

export function DemoBadge({ label = DEMO_LABEL, className }: { label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-warning",
        className,
      )}
    >
      <FlaskConical className="size-3" aria-hidden />
      {label}
    </span>
  );
}
