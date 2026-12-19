export type ModuleId = "website" | "lan" | "wlan" | "infrastructure" | "server";

export type Severity = "Critical" | "High" | "Medium" | "Low" | "Informational";
export type FindingStatus = "Open" | "In Progress" | "Resolved" | "Accepted Risk";
export type VerificationStatus = "Confirmed" | "Requires Verification" | "False Positive";
export type ModuleStatus = "Not Started" | "In Progress" | "Completed" | "Requires Review";
export type CategoryOutcome = "Satisfactory" | "Needs Attention" | "Not Satisfactory" | "Observation";
export type Priority = "Immediate" | "Planned" | "Advisory";
export type ReportType = ModuleId | "combined";
export type UserRole = "Admin" | "IT Staff" | "Viewer";

export interface AssessmentCategory {
  id: string;
  name: string;
  description: string;
  outcome: CategoryOutcome;
  /** Fictional sample observation shown once a simulation has been run. */
  observation: string;
}

export interface Recommendation {
  title: string;
  detail: string;
  priority: Priority;
}

export interface FindingTemplate {
  id: string;
  title: string;
  severity: Severity;
  verification: VerificationStatus;
  affectedAsset: string;
  description: string;
  /** Fictional sample evidence. Never real evidence. */
  evidence: string;
  impact: string;
  remediation: string;
}

export interface Finding extends FindingTemplate {
  module: ModuleId;
  status: FindingStatus;
  /** ISO timestamp */
  identifiedAt: string;
  updatedAt: string;
}

export interface AssessmentSession {
  id: string;
  module: ModuleId;
  /** ISO timestamp */
  date: string;
  type: string;
  status: Exclude<ModuleStatus, "Not Started" | "In Progress">;
  findingsCount: number;
  /** Target as entered by the operator. Never contacted in simulation mode. */
  target: string;
  categoriesReviewed: number;
}

export interface ReportSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface ReportDocument {
  title: string;
  subtitle: string;
  organisation: string;
  generatedAt: string;
  reportId: string;
  sections: ReportSection[];
}

export interface ReportRecord {
  id: string;
  type: ReportType;
  title: string;
  generatedAt: string;
  findingsCount: number;
  generatedBy: string;
  /** Snapshot of the report contents at generation time. */
  document: ReportDocument;
}

export interface ActivityEvent {
  id: string;
  at: string;
  kind: "assessment" | "finding" | "report" | "system";
  message: string;
  module?: ModuleId;
}

export interface ModuleState {
  status: ModuleStatus;
  lastSessionId: string | null;
  target: string;
}

export interface WorkspaceSettings {
  projectName: string;
  organisationName: string;
  displayName: string;
  email: string;
  role: UserRole;
  dateFormat: "long" | "iso";
  reduceMotion: boolean;
  simulationSpeed: "standard" | "fast";
}

export interface WorkspaceState {
  version: 1;
  findings: Finding[];
  sessions: AssessmentSession[];
  reports: ReportRecord[];
  activity: ActivityEvent[];
  modules: Record<ModuleId, ModuleState>;
  settings: WorkspaceSettings;
  notificationsReadAt: string | null;
  sessionStartedAt: string;
}

export interface ModuleDefinition {
  id: ModuleId;
  name: string;
  shortName: string;
  route:
    | "/website-security"
    | "/lan-security"
    | "/wlan-security"
    | "/infrastructure-security"
    | "/server-security";
  description: string;
  summary: string;
  defaultTarget: string;
  assessmentType: string;
  findingPrefix: string;
  categories: AssessmentCategory[];
  findings: FindingTemplate[];
  recommendations: Recommendation[];
}
