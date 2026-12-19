import { describe, expect, it } from "vitest";

import { completeSimulation, computeStats, createBaselineState, createReport, moduleStatus, updateFinding } from "@/lib/netguardian/engine";
import { MODULES, MODULE_ORDER } from "@/lib/netguardian/sample-data";

const NOW = "2026-12-19T16:00:00.000Z";

describe("simulation engine", () => {
  it("starts with Website and LAN assessed and the other modules not started", () => {
    const s = createBaselineState();
    expect(MODULE_ORDER.map((m) => moduleStatus(s, m))).toEqual([
      "Completed",
      "Requires Review",
      "Not Started",
      "Not Started",
      "Not Started",
    ]);
  });

  it("adds a module's sample findings, a history record and updated statistics when simulated", () => {
    const before = createBaselineState();
    const { state, session, added } = completeSimulation(before, "server", "", NOW);
    expect(added).toBe(MODULES.server.findings.length);
    expect(state.findings.filter((f) => f.module === "server")).toHaveLength(MODULES.server.findings.length);
    expect(state.sessions[0]).toEqual(session);
    expect(computeStats(state).assessmentsCompleted).toBe(computeStats(before).assessmentsCompleted + 1);
    expect(computeStats(state).criticalFindings).toBe(computeStats(before).criticalFindings + 1);
  });

  it("does not duplicate findings or discard status changes when a module is simulated again", () => {
    let s = completeSimulation(createBaselineState(), "wlan", "", NOW).state;
    s = updateFinding(s, "NG-WLAN-001", { status: "Resolved" }, NOW);
    const again = completeSimulation(s, "wlan", "", NOW);
    expect(again.added).toBe(0);
    expect(again.state.findings.find((f) => f.id === "NG-WLAN-001")?.status).toBe("Resolved");
    expect(again.state.findings).toHaveLength(s.findings.length);
  });

  it("moves a module from Requires Review to Completed once its unverified High finding is confirmed", () => {
    const s = updateFinding(createBaselineState(), "NG-LAN-001", { verification: "Confirmed" }, NOW);
    expect(moduleStatus(s, "lan")).toBe("Completed");
  });

  it("refuses a report for a module that has not been simulated and builds one from simulated results", () => {
    const s = createBaselineState();
    expect(createReport(s, "server", NOW)).toHaveProperty("error");
    const ok = createReport(s, "combined", NOW);
    if (!("report" in ok)) throw new Error("expected a report");
    expect(ok.report.findingsCount).toBe(s.findings.length);
    expect(ok.report.document.sections[0]?.heading).toBe("Demonstration Notice");
  });
});
