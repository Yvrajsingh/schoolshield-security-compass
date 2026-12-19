/**
 * Pure simulation engine: every function takes a workspace and returns a new one.
 * No randomness, no network access. Results come only from the controlled sample datasets.
 */
import { DEMO_ORGANISATION, MODULES, MODULE_ORDER, TOTAL_ASSETS } from "./sample-data";
import { REPORT_TITLES, buildReportDocument, reportModules } from "./report";
import type {
  ActivityEvent,
  AssessmentSession,
  Finding,
  FindingStatus,
  ModuleId,
  ModuleStatus,
  ReportRecord,
  ReportType,
  VerificationStatus,
  WorkspaceSettings,
  WorkspaceState,
} from "./types";

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  projectName: "NetGuardian",
  organisationName: DEMO_ORGANISATION,
  displayName: "Demo Administrator",
  email: "it.admin@northfield-academy.example",
  role: "Admin",
  dateFormat: "long",
  reduceMotion: false,
  simulationSpeed: "standard",
};

const pad4 = (n: number) => String(n).padStart(4, "0");

function nextSessionId(state: WorkspaceState): string {
  const max = state.sessions.reduce((m, s) => Math.max(m, Number(s.id.slice(-4)) || 0), 0);
  return `NG-AS-${pad4(max + 1)}`;
}

function nextReportId(state: WorkspaceState): string {
  const max = state.reports.reduce((m, r) => Math.max(m, Number(r.id.slice(-4)) || 0), 0);
  return `NG-RPT-${pad4(max + 1)}`;
}

function event(state: WorkspaceState, e: Omit<ActivityEvent, "id">): ActivityEvent[] {
  return [{ ...e, id: `EV-${pad4(state.activity.length + 1)}` }, ...state.activity].slice(0, 60);
}

/** A module needs review while a Critical or High finding is unverified and unresolved. */
function needsReview(findings: Finding[], module: ModuleId): boolean {
  return findings.some(
    (f) =>
      f.module === module &&
      (f.severity === "Critical" || f.severity === "High") &&
      f.verification === "Requires Verification" &&
      f.status !== "Resolved",
  );
}

export function moduleStatus(state: WorkspaceState, module: ModuleId): ModuleStatus {
  if (state.modules[module].lastSessionId === null) return "Not Started";
  return needsReview(state.findings, module) ? "Requires Review" : "Completed";
}

export function completeSimulation(
  state: WorkspaceState,
  module: ModuleId,
  target: string,
  nowIso: string,
): { state: WorkspaceState; session: AssessmentSession; added: number } {
  const def = MODULES[module];
  const existing = new Set(state.findings.map((f) => f.id));
  const fresh: Finding[] = def.findings
    .filter((t) => !existing.has(t.id))
    .map((t) => ({ ...t, module, status: "Open", identifiedAt: nowIso, updatedAt: nowIso }));
  const findings = [...state.findings, ...fresh];
  const session: AssessmentSession = {
    id: nextSessionId(state),
    module,
    date: nowIso,
    type: def.assessmentType,
    status: needsReview(findings, module) ? "Requires Review" : "Completed",
    findingsCount: findings.filter((f) => f.module === module).length,
    target: target.trim() || def.defaultTarget,
    categoriesReviewed: def.categories.length,
  };
  const next: WorkspaceState = {
    ...state,
    findings,
    sessions: [session, ...state.sessions],
    modules: {
      ...state.modules,
      [module]: { status: session.status, lastSessionId: session.id, target: session.target },
    },
    activity: event(state, {
      at: nowIso,
      kind: "assessment",
      module,
      message: `${def.name} simulation ${session.id} finished with ${session.findingsCount} sample findings`,
    }),
  };
  return { state: next, session, added: fresh.length };
}

export function updateFinding(
  state: WorkspaceState,
  id: string,
  patch: { status?: FindingStatus; verification?: VerificationStatus },
  nowIso: string,
): WorkspaceState {
  const current = state.findings.find((f) => f.id === id);
  if (!current) return state;
  const updated: Finding = { ...current, ...patch, updatedAt: nowIso };
  const what = patch.status
    ? `status set to ${patch.status}`
    : `verification set to ${patch.verification ?? current.verification}`;
  return {
    ...state,
    findings: state.findings.map((f) => (f.id === id ? updated : f)),
    activity: event(state, { at: nowIso, kind: "finding", module: current.module, message: `${id} ${what}` }),
  };
}

export function createReport(
  state: WorkspaceState,
  type: ReportType,
  nowIso: string,
): { state: WorkspaceState; report: ReportRecord } | { error: string } {
  const modules = reportModules(state, type);
  if (modules.length === 0) {
    return {
      error:
        type === "combined"
          ? "Run at least one module simulation before generating the combined report."
          : `Run the ${MODULES[type].name} simulation before generating this report.`,
    };
  }
  const id = nextReportId(state);
  const document = buildReportDocument(state, type, id, nowIso);
  const report: ReportRecord = {
    id,
    type,
    title: REPORT_TITLES[type],
    generatedAt: nowIso,
    findingsCount: state.findings.filter((f) => modules.includes(f.module)).length,
    generatedBy: state.settings.displayName,
    document,
  };
  return {
    report,
    state: {
      ...state,
      reports: [report, ...state.reports],
      activity: event(state, { at: nowIso, kind: "report", message: `${report.title} ${id} generated` }),
    },
  };
}

export function deleteReport(state: WorkspaceState, id: string, nowIso: string): WorkspaceState {
  if (!state.reports.some((r) => r.id === id)) return state;
  return {
    ...state,
    reports: state.reports.filter((r) => r.id !== id),
    activity: event(state, { at: nowIso, kind: "report", message: `Report ${id} deleted` }),
  };
}

/** A session has a report when one covering its module was generated on or after it. */
export function reportForSession(state: WorkspaceState, session: AssessmentSession): ReportRecord | undefined {
  return state.reports.find(
    (r) => (r.type === session.module || r.type === "combined") && r.generatedAt >= session.date,
  );
}

export interface WorkspaceStats {
  totalAssets: number;
  assessmentsCompleted: number;
  totalFindings: number;
  criticalFindings: number;
  highFindings: number;
  resolvedFindings: number;
}

export function computeStats(state: WorkspaceState): WorkspaceStats {
  const count = (fn: (f: Finding) => boolean) => state.findings.filter(fn).length;
  return {
    totalAssets: TOTAL_ASSETS,
    assessmentsCompleted: state.sessions.length,
    totalFindings: state.findings.length,
    criticalFindings: count((f) => f.severity === "Critical"),
    highFindings: count((f) => f.severity === "High"),
    resolvedFindings: count((f) => f.status === "Resolved"),
  };
}

/**
 * Starting point for the demo: Website and LAN have earlier simulated assessments,
 * the other three modules have not been started.
 */
export function createBaselineState(): WorkspaceState {
  let state: WorkspaceState = {
    version: 1,
    findings: [],
    sessions: [],
    reports: [],
    activity: [],
    modules: Object.fromEntries(
      MODULE_ORDER.map((id) => [id, { status: "Not Started", lastSessionId: null, target: MODULES[id].defaultTarget }]),
    ) as WorkspaceState["modules"],
    settings: DEFAULT_SETTINGS,
    notificationsReadAt: null,
    sessionStartedAt: "2026-12-19T09:00:00.000Z",
  };
  const history: [ModuleId, string][] = [
    ["website", "2026-11-04T10:15:00.000Z"],
    ["lan", "2026-11-12T13:40:00.000Z"],
    ["website", "2026-11-24T09:05:00.000Z"],
    ["lan", "2026-12-03T14:20:00.000Z"],
    ["website", "2026-12-15T11:30:00.000Z"],
  ];
  for (const [module, at] of history) {
    state = completeSimulation(state, module, MODULES[module].defaultTarget, at).state;
  }
  state = updateFinding(state, "NG-WEB-005", { status: "Resolved" }, "2026-11-26T10:00:00.000Z");
  state = updateFinding(state, "NG-WEB-002", { status: "In Progress" }, "2026-12-15T12:10:00.000Z");
  state = updateFinding(state, "NG-LAN-006", { status: "Resolved" }, "2026-12-04T09:30:00.000Z");
  state = updateFinding(state, "NG-LAN-004", { status: "In Progress" }, "2026-12-05T15:45:00.000Z");
  const report = createReport(state, "website", "2026-12-15T12:30:00.000Z");
  if ("state" in report) state = report.state;
  return state;
}
