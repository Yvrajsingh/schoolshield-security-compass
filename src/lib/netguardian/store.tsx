import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { getDataSource, type WorkspaceChange } from "./data-source";
import {
  completeSimulation,
  computeStats,
  createBaselineState,
  createReport,
  deleteReport as deleteReportFromState,
  moduleStatus as moduleStatusOf,
  updateFinding as updateFindingInState,
  type WorkspaceStats,
} from "./engine";
import { MODULES } from "./sample-data";
import type {
  AssessmentSession,
  FindingStatus,
  ModuleId,
  ModuleStatus,
  ReportRecord,
  ReportType,
  VerificationStatus,
  WorkspaceSettings,
  WorkspaceState,
} from "./types";

export interface RunningSimulation {
  module: ModuleId;
  step: number;
  total: number;
  label: string;
}

interface WorkspaceContextValue {
  ready: boolean;
  state: WorkspaceState;
  stats: WorkspaceStats;
  running: RunningSimulation | null;
  saveError: string | null;
  moduleStatus: (module: ModuleId) => ModuleStatus;
  runSimulation: (module: ModuleId, target: string) => Promise<{ session: AssessmentSession; added: number } | null>;
  updateFinding: (id: string, patch: { status?: FindingStatus; verification?: VerificationStatus }) => void;
  generateReport: (type: ReportType) => { report: ReportRecord } | { error: string };
  deleteReport: (id: string) => void;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  markNotificationsRead: () => void;
  resetDemo: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(createBaselineState);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState<RunningSimulation | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const stateRef = useRef(state);
  const runningRef = useRef(false);

  const apply = useCallback((next: WorkspaceState, change: WorkspaceChange) => {
    stateRef.current = next;
    setState(next);
    getDataSource()
      .commit(change, next)
      .then(() => setSaveError(null))
      .catch(() => setSaveError("Changes could not be saved in this browser. They will be lost on reload."));
  }, []);

  useEffect(() => {
    let cancelled = false;
    getDataSource()
      .load()
      .catch(() => null)
      .then((stored) => {
        if (cancelled) return;
        const next = stored ?? { ...createBaselineState(), sessionStartedAt: new Date().toISOString() };
        stateRef.current = next;
        setState(next);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", state.settings.reduceMotion);
  }, [state.settings.reduceMotion]);

  const runSimulation = useCallback<WorkspaceContextValue["runSimulation"]>(
    async (module, target) => {
      if (runningRef.current) return null;
      runningRef.current = true;
      const def = MODULES[module];
      const delay = stateRef.current.settings.simulationSpeed === "fast" ? 140 : 420;
      try {
        for (let i = 0; i < def.categories.length; i += 1) {
          setRunning({ module, step: i + 1, total: def.categories.length, label: def.categories[i]?.name ?? "" });
          await wait(delay);
        }
        const result = completeSimulation(stateRef.current, module, target, new Date().toISOString());
        apply(result.state, {
          kind: "assessment-completed",
          session: result.session,
          findings: result.state.findings.filter((f) => f.module === module),
          activity: result.state.activity,
        });
        return { session: result.session, added: result.added };
      } finally {
        runningRef.current = false;
        setRunning(null);
      }
    },
    [apply],
  );

  const updateFinding = useCallback<WorkspaceContextValue["updateFinding"]>(
    (id, patch) => {
      const next = updateFindingInState(stateRef.current, id, patch, new Date().toISOString());
      const finding = next.findings.find((f) => f.id === id);
      if (finding && next !== stateRef.current) apply(next, { kind: "finding-updated", finding });
    },
    [apply],
  );

  const generateReport = useCallback<WorkspaceContextValue["generateReport"]>(
    (type) => {
      const result = createReport(stateRef.current, type, new Date().toISOString());
      if ("error" in result) return result;
      apply(result.state, { kind: "report-created", report: result.report });
      return { report: result.report };
    },
    [apply],
  );

  const deleteReport = useCallback(
    (id: string) => {
      const next = deleteReportFromState(stateRef.current, id, new Date().toISOString());
      if (next !== stateRef.current) apply(next, { kind: "report-deleted", reportId: id });
    },
    [apply],
  );

  const updateSettings = useCallback(
    (patch: Partial<WorkspaceSettings>) => {
      const settings = { ...stateRef.current.settings, ...patch };
      apply({ ...stateRef.current, settings }, { kind: "settings-updated", settings });
    },
    [apply],
  );

  const markNotificationsRead = useCallback(() => {
    const at = new Date().toISOString();
    apply({ ...stateRef.current, notificationsReadAt: at }, { kind: "notifications-read", at });
  }, [apply]);

  const resetDemo = useCallback(async () => {
    await getDataSource().reset();
    const next = { ...createBaselineState(), sessionStartedAt: new Date().toISOString() };
    stateRef.current = next;
    setState(next);
  }, []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      ready,
      state,
      stats: computeStats(state),
      running,
      saveError,
      moduleStatus: (module) => (running?.module === module ? "In Progress" : moduleStatusOf(state, module)),
      runSimulation,
      updateFinding,
      generateReport,
      deleteReport,
      updateSettings,
      markNotificationsRead,
      resetDemo,
    }),
    [ready, state, running, saveError, runSimulation, updateFinding, generateReport, deleteReport, updateSettings, markNotificationsRead, resetDemo],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return ctx;
}
