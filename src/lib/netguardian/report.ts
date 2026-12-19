import { DEMO_DISCLAIMER, MODULES, MODULE_ORDER } from "./sample-data";
import type {
  Finding,
  ModuleId,
  ReportDocument,
  ReportSection,
  ReportType,
  Severity,
  WorkspaceState,
} from "./types";
import { formatDate } from "./format";

export const SEVERITIES: Severity[] = ["Critical", "High", "Medium", "Low", "Informational"];

export const SEVERITY_DEFINITIONS: Record<Severity, string> = {
  Critical: "Requires immediate action; likely to lead to serious compromise if left unaddressed.",
  High: "Should be addressed as a priority; meaningful risk to systems or data.",
  Medium: "Should be planned for remediation; risk depends on other conditions.",
  Low: "Minor weakness; address as part of routine maintenance.",
  Informational: "No direct risk; recorded for awareness and good practice.",
};

export const REPORT_TITLES: Record<ReportType, string> = {
  website: "Website Security Report",
  lan: "LAN Security Report",
  wlan: "WLAN Security Report",
  infrastructure: "Infrastructure Security Report",
  server: "Server Security Report",
  combined: "Combined School Security Assessment Report",
};

export const REPORT_TYPES: ReportType[] = [...MODULE_ORDER, "combined"];

export function assessedModules(state: WorkspaceState): ModuleId[] {
  return MODULE_ORDER.filter((id) => state.modules[id].lastSessionId !== null);
}

/** Modules a report of this type would cover given the current workspace. */
export function reportModules(state: WorkspaceState, type: ReportType): ModuleId[] {
  const assessed = assessedModules(state);
  return type === "combined" ? assessed : assessed.filter((id) => id === type);
}

export function severityCounts(findings: Finding[]): Record<Severity, number> {
  const counts: Record<Severity, number> = { Critical: 0, High: 0, Medium: 0, Low: 0, Informational: 0 };
  for (const f of findings) counts[f.severity] += 1;
  return counts;
}

const severityRank = (s: Severity) => SEVERITIES.indexOf(s);

export function buildReportDocument(
  state: WorkspaceState,
  type: ReportType,
  reportId: string,
  nowIso: string,
): ReportDocument {
  const modules = reportModules(state, type);
  const fmt = state.settings.dateFormat;
  const findings = state.findings
    .filter((f) => modules.includes(f.module))
    .sort((a, b) => severityRank(a.severity) - severityRank(b.severity) || a.id.localeCompare(b.id));
  const counts = severityCounts(findings);
  const open = findings.filter((f) => f.status === "Open" || f.status === "In Progress").length;
  const moduleNames = modules.map((id) => MODULES[id].name).join(", ");

  const sessions = modules
    .map((id) => state.sessions.find((s) => s.id === state.modules[id].lastSessionId))
    .filter((s) => s !== undefined);

  const sections: ReportSection[] = [
    {
      heading: "Demonstration Notice",
      paragraphs: [
        "This report was produced by NetGuardian in simulation mode. " + DEMO_DISCLAIMER,
        "No network, website, device or server was contacted or scanned to produce this report.",
      ],
    },
    {
      heading: "Assessment Date",
      table: {
        head: ["Module", "Assessment ID", "Assessment date", "Assessment type"],
        rows: sessions.map((s) => [MODULES[s.module].name, s.id, formatDate(s.date, fmt), s.type]),
      },
    },
    {
      heading: "Assessment Scope",
      paragraphs: [`Modules covered: ${moduleNames}.`],
      bullets: modules.map((id) => `${MODULES[id].name}: ${state.modules[id].target} (not contacted in simulation mode)`),
    },
    {
      heading: "Executive Summary",
      paragraphs: [
        `This demonstration report summarises ${findings.length} sample findings across ${modules.length} ${modules.length === 1 ? "module" : "modules"} for ${state.settings.organisationName}. ${open} remain open or in progress.`,
        `By severity: ${SEVERITIES.map((s) => `${counts[s]} ${s}`).join(", ")}.`,
        counts.Critical + counts.High > 0
          ? "The sample data includes Critical or High findings. In a real assessment these would be prioritised for immediate remediation."
          : "The sample data contains no Critical or High findings.",
      ],
    },
    {
      heading: "Methodology",
      paragraphs: [
        "In this prototype, results are loaded from controlled sample datasets by the NetGuardian simulation engine. No assessment tools were executed.",
        "In a future production release, assessments will be executed only by an authenticated, scope-restricted and audited backend service against targets an administrator has authorised.",
      ],
    },
    ...modules.map<ReportSection>((id) => ({
      heading: `Assessment Results: ${MODULES[id].name}`,
      table: {
        head: ["Category", "Outcome", "Sample observation"],
        rows: MODULES[id].categories.map((c) => [c.name, c.outcome, c.observation]),
      },
    })),
    {
      heading: "Findings",
      table: {
        head: ["ID", "Finding", "Module", "Severity", "Status", "Verification"],
        rows: findings.map((f) => [f.id, f.title, MODULES[f.module].shortName, f.severity, f.status, f.verification]),
      },
    },
    {
      heading: "Severity Classification",
      table: {
        head: ["Severity", "Count", "Definition"],
        rows: SEVERITIES.map((s) => [s, String(counts[s]), SEVERITY_DEFINITIONS[s]]),
      },
    },
    {
      heading: "Evidence, Potential Impact and Recommended Remediation",
      paragraphs: ["Evidence entries are fictional samples and are not real evidence."],
      table: {
        head: ["Finding", "Affected asset", "Sample evidence", "Potential impact", "Recommended remediation"],
        rows: findings.map((f) => [`${f.id}\n${f.title}`, f.affectedAsset, f.evidence, f.impact, f.remediation]),
      },
    },
    {
      heading: "Limitations",
      bullets: [
        "All content is fictional demonstration data and must not be treated as an assessment of any real school.",
        "No scanning, probing or testing of any system took place.",
        "Findings, evidence and outcomes are fixed samples and do not change with the target entered.",
        "A real assessment requires written authorisation and a defined scope.",
      ],
    },
    {
      heading: "Conclusion",
      paragraphs: [
        "This report demonstrates the structure and content NetGuardian will produce for authorised assessments. Detect. Analyse. Protect.",
      ],
    },
  ];

  return {
    title: REPORT_TITLES[type],
    subtitle: "Demonstration report generated from simulated data",
    organisation: state.settings.organisationName,
    generatedAt: nowIso,
    reportId,
    sections,
  };
}
