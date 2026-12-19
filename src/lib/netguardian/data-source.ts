/**
 * Data-access layer.
 *
 * The interface below is the only thing the UI store talks to. Today it is backed by the
 * browser (LocalDemoDataSource). To move to Supabase later, write a second implementation
 * that maps each WorkspaceChange to the planned tables (see PLANNED_ENTITIES) and swap the
 * instance returned by getDataSource(). No page or component needs to change.
 *
 * No backend credentials belong in this file or anywhere in frontend code.
 */
import type { ActivityEvent, AssessmentSession, Finding, ModuleId, ReportRecord, WorkspaceSettings, WorkspaceState } from "./types";

export type WorkspaceChange =
  | { kind: "assessment-completed"; session: AssessmentSession; findings: Finding[]; activity: ActivityEvent[] } // assessment_sessions, assessment_results, findings, audit_logs
  | { kind: "finding-updated"; finding: Finding } // findings, audit_logs
  | { kind: "report-created"; report: ReportRecord } // reports, audit_logs
  | { kind: "report-deleted"; reportId: string } // reports, audit_logs
  | { kind: "settings-updated"; settings: WorkspaceSettings } // profiles
  | { kind: "notifications-read"; at: string } // profiles
  | { kind: "target-updated"; module: ModuleId; target: string }; // approved_scopes

export interface WorkspaceDataSource {
  readonly kind: "local-demo" | "supabase";
  readonly label: string;
  /** Returns the stored workspace, or null when nothing has been stored yet. */
  load(): Promise<WorkspaceState | null>;
  /** Persists one change. `next` is the full workspace after the change. */
  commit(change: WorkspaceChange, next: WorkspaceState): Promise<void>;
  /** Removes everything stored so the demo baseline is used again. */
  reset(): Promise<void>;
}

const STORAGE_KEY = "netguardian.demo-workspace.v1";

class LocalDemoDataSource implements WorkspaceDataSource {
  readonly kind = "local-demo" as const;
  readonly label = "Local demonstration data (this browser only)";

  async load(): Promise<WorkspaceState | null> {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
      if (parsed.version !== 1 || !Array.isArray(parsed.findings) || !Array.isArray(parsed.sessions)) return null;
      return parsed as WorkspaceState;
    } catch {
      return null;
    }
  }

  async commit(_change: WorkspaceChange, next: WorkspaceState): Promise<void> {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  async reset(): Promise<void> {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

let instance: WorkspaceDataSource | null = null;

export function getDataSource(): WorkspaceDataSource {
  instance ??= new LocalDemoDataSource();
  return instance;
}

/* --------------------------- Integration status --------------------------- */

export type IntegrationState = "Not Connected" | "Connected";

export interface IntegrationStatus {
  id: string;
  name: string;
  description: string;
  state: IntegrationState;
}

/**
 * Nothing is connected in the prototype. A future backend must verify each
 * connection before any of these report "Connected".
 */
export async function getCoreIntegrations(): Promise<IntegrationStatus[]> {
  return [
    { id: "supabase", name: "Supabase", description: "Accounts, roles and stored assessment data", state: "Not Connected" },
    { id: "assessment-backend", name: "Assessment backend", description: "Administrator-controlled service that will run authorised, audited assessments", state: "Not Connected" },
  ];
}
