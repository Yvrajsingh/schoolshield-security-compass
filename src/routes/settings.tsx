import { createFileRoute } from "@tanstack/react-router";
import { Check, Info, Loader2, Minus, RefreshCw, RotateCcw, Settings as SettingsIcon } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Pill } from "@/components/netguardian/badges";
import { LogoMark } from "@/components/netguardian/logo";
import { PageHeader, Section } from "@/components/netguardian/page";
import { ResetDemoDialog } from "@/components/netguardian/reset-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { getCoreIntegrations, getDataSource, type IntegrationStatus } from "@/lib/netguardian/data-source";
import { formatDateTime } from "@/lib/netguardian/format";
import { PLANNED_ENTITIES, PLANNED_TOOLS, ROLE_PERMISSIONS } from "@/lib/netguardian/sample-data";
import { useWorkspace } from "@/lib/netguardian/store";
import type { WorkspaceSettings } from "@/lib/netguardian/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings | NetGuardian" },
      { name: "description", content: "NetGuardian settings: workspace preferences, demo profile, role permissions, integration status and demo data reset." },
      { property: "og:title", content: "Settings | NetGuardian" },
      { property: "og:description", content: "Workspace, account, security and integration settings for the NetGuardian prototype." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Settings,
});

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function Settings() {
  const { state, updateSettings } = useWorkspace();
  const s = state.settings;
  const [projectName, setProjectName] = useState(s.projectName);
  const [organisationName, setOrganisationName] = useState(s.organisationName);
  const [displayName, setDisplayName] = useState(s.displayName);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [integrations, setIntegrations] = useState<IntegrationStatus[] | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    setProjectName(s.projectName);
    setOrganisationName(s.organisationName);
    setDisplayName(s.displayName);
  }, [s.projectName, s.organisationName, s.displayName]);

  const loadIntegrations = async (announce: boolean) => {
    setChecking(true);
    try {
      const result = await getCoreIntegrations();
      setIntegrations(result);
      if (announce) {
        const connected = result.filter((i) => i.state === "Connected").length;
        toast.info(connected === 0 ? "No integrations are configured" : `${connected} integrations connected`, {
          description: connected === 0 ? "Supabase, the assessment backend and all tools are Not Connected." : undefined,
        });
      }
    } catch {
      toast.error("Integration status could not be checked.");
    } finally {
      setChecking(false);
    }
  };
  useEffect(() => {
    void loadIntegrations(false);
  }, []);

  const saveGeneral = (e: FormEvent) => {
    e.preventDefault();
    if (projectName.trim() === "" || organisationName.trim() === "") {
      setGeneralError("Project name and organisation name are both required.");
      return;
    }
    setGeneralError(null);
    updateSettings({ projectName: projectName.trim().slice(0, 80), organisationName: organisationName.trim().slice(0, 120) });
    toast.success("General settings saved");
  };

  const saveAccount = (e: FormEvent) => {
    e.preventDefault();
    if (displayName.trim() === "") {
      setAccountError("Display name is required.");
      return;
    }
    setAccountError(null);
    updateSettings({ displayName: displayName.trim().slice(0, 80) });
    toast.success("Account settings saved");
  };

  const role = ROLE_PERMISSIONS.find((r) => r.role === s.role);
  const permissionNames = Object.keys(ROLE_PERMISSIONS[0]?.permissions ?? {});

  return (
    <div>
      <PageHeader title="Settings" description="Workspace preferences, demo profile, access overview and integration status." icon={SettingsIcon} />

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="General Settings" description="Names used across the workspace and reports" demo={false}>
          <form onSubmit={saveGeneral} className="space-y-4" noValidate>
            <Field id="project-name" label="Project name">
              <Input id="project-name" value={projectName} maxLength={80} onChange={(e) => setProjectName(e.target.value)} />
            </Field>
            <Field id="organisation-name" label="Organisation name" hint="Shown on report cover pages. Keep it clearly fictional for demonstrations.">
              <Input id="organisation-name" value={organisationName} maxLength={120} onChange={(e) => setOrganisationName(e.target.value)} />
            </Field>
            {generalError ? <p role="alert" className="text-sm text-critical">{generalError}</p> : null}
            <Button type="submit">Save general settings</Button>
          </form>

          <div className="mt-6 space-y-4 border-t border-border pt-5">
            <h3 className="font-sans text-sm font-semibold">Application preferences</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="date-format" label="Date format">
                <Select value={s.dateFormat} onValueChange={(v) => updateSettings({ dateFormat: v as WorkspaceSettings["dateFormat"] })}>
                  <SelectTrigger id="date-format"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="long">19 Dec 2026</SelectItem>
                    <SelectItem value="iso">2026-12-19</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field id="simulation-speed" label="Simulation speed">
                <Select value={s.simulationSpeed} onValueChange={(v) => updateSettings({ simulationSpeed: v as WorkspaceSettings["simulationSpeed"] })}>
                  <SelectTrigger id="simulation-speed"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard (for presenting)</SelectItem>
                    <SelectItem value="fast">Fast</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface p-3">
              <div>
                <Label htmlFor="reduce-motion">Reduce motion</Label>
                <p className="text-xs text-muted-foreground">Turns off interface animations.</p>
              </div>
              <Switch id="reduce-motion" checked={s.reduceMotion} onCheckedChange={(v) => updateSettings({ reduceMotion: v })} />
            </div>
          </div>
        </Section>

        <Section title="Account Settings" description="Demo profile. No sign-in is configured in the prototype" demo={false}>
          <form onSubmit={saveAccount} className="space-y-4" noValidate>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
              <span className="bg-gradient-brand flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-primary-foreground">
                {s.displayName.split(/\s+/).map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{s.displayName}</p>
                <p className="truncate text-xs text-muted-foreground">{s.role} · demo profile</p>
              </div>
            </div>
            <Field id="display-name" label="Display name">
              <Input id="display-name" value={displayName} maxLength={80} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field id="email" label="Email" hint="Display only. A real email address will come from the account once sign-in is connected.">
              <Input id="email" value={s.email} readOnly className="text-muted-foreground" />
            </Field>
            {accountError ? <p role="alert" className="text-sm text-critical">{accountError}</p> : null}
            <Button type="submit">Save account settings</Button>
          </form>
        </Section>

        <Section title="Security Settings" description="Role, planned permissions and session" demo={false}>
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="role" label="Demo role" hint={role?.summary ?? ""}>
                <Select value={s.role} onValueChange={(v) => updateSettings({ role: v as WorkspaceSettings["role"] })}>
                  <SelectTrigger id="role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_PERMISSIONS.map((r) => (<SelectItem key={r.role} value={r.role}>{r.role}</SelectItem>))}
                  </SelectContent>
                </Select>
              </Field>
              <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                <p className="text-xs text-muted-foreground">Session</p>
                <p className="mt-0.5">Local demo session</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Started {formatDateTime(state.sessionStartedAt, s.dateFormat)} · not authenticated</p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-primary/25 bg-primary/5 p-3 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              Roles are a preview of planned access control. They are not enforced until accounts are connected, so the demo role does not restrict this prototype.
            </div>
            <div className="-mx-4 overflow-x-auto sm:-mx-5">
              <table className="w-full min-w-[460px] text-sm">
                <caption className="sr-only">Access permissions overview by role</caption>
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                    <th scope="col" className="px-4 py-2 text-left font-medium sm:px-5">Permission</th>
                    {ROLE_PERMISSIONS.map((r) => (
                      <th key={r.role} scope="col" className={r.role === s.role ? "px-3 py-2 text-center font-semibold text-primary" : "px-3 py-2 text-center font-medium"}>{r.role}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {permissionNames.map((p) => (
                    <tr key={p} className="border-b border-border last:border-0">
                      <th scope="row" className="px-4 py-2.5 text-left font-normal sm:px-5">{p}</th>
                      {ROLE_PERMISSIONS.map((r) => (
                        <td key={r.role} className="px-3 py-2.5 text-center">
                          {r.permissions[p] ? (
                            <Check className="mx-auto size-4 text-success" aria-label="Allowed" />
                          ) : (
                            <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Not allowed" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Section>

        <Section
          title="Integration Settings"
          description="Nothing is connected in the prototype"
          demo={false}
          action={
            <Button variant="outline" size="sm" onClick={() => void loadIntegrations(true)} disabled={checking}>
              {checking ? <Loader2 className="animate-spin" /> : <RefreshCw />}
              Check status
            </Button>
          }
        >
          <ul className="space-y-2.5">
            {(integrations ?? []).map((i) => (
              <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-surface p-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{i.name === "Supabase" ? "Supabase connection" : `${i.name} connection`}</p>
                  <p className="text-xs text-muted-foreground">{i.description}</p>
                </div>
                <Pill tone={i.state === "Connected" ? "success" : "neutral"} dot>{i.state}</Pill>
              </li>
            ))}
            <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-surface p-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold">Current data source</p>
                <p className="text-xs text-muted-foreground">{getDataSource().label}</p>
              </div>
              <Pill tone="warning">Simulation</Pill>
            </li>
          </ul>

          <h3 className="mt-6 font-sans text-sm font-semibold">Tool integration status</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Planned tools for a separate administrator-controlled assessment backend. The browser never runs tools or commands; future assessments will run only through authenticated, scope-restricted and audited backend services.
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {PLANNED_TOOLS.map((t) => (
              <li key={t.name} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{t.name}</p>
                  <Pill tone="neutral">Not Connected</Pill>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{t.purpose}</p>
              </li>
            ))}
          </ul>

          <h3 className="mt-6 font-sans text-sm font-semibold">Planned data model</h3>
          <ul className="mt-2 divide-y divide-border rounded-lg border border-border text-sm">
            {PLANNED_ENTITIES.map((e) => (
              <li key={e.table} className="grid gap-x-3 px-3 py-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <span className="font-mono text-[13px] text-primary">{e.table}</span>
                <span className="text-muted-foreground">{e.purpose}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Demo data" description="Restore the starting demonstration workspace" demo={false}>
          <p className="text-sm text-muted-foreground">
            Resetting removes simulation results, finding status changes, generated reports and settings changes stored in this browser.
          </p>
          <Button variant="destructive" className="mt-4" onClick={() => setResetOpen(true)}>
            <RotateCcw />
            Reset Demo Data
          </Button>
        </Section>

        <Section title="About NetGuardian" demo={false}>
          <div className="flex items-center gap-4">
            <LogoMark className="size-14" />
            <div>
              <p className="font-display text-xl font-semibold">{s.projectName}</p>
              <p className="text-sm text-primary">Detect. Analyse. Protect.</p>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-[7rem_minmax(0,1fr)] gap-y-2 text-sm">
            <dt className="text-muted-foreground">Version</dt>
            <dd>1.0 Prototype</dd>
            <dt className="text-muted-foreground">Mode</dt>
            <dd>Simulation only</dd>
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            NetGuardian is a modular, AI-assisted cybersecurity assessment and reporting platform designed to help authorised school IT administrators understand and evaluate the security posture of their digital infrastructure across websites, LAN, WLAN, network infrastructure and servers. This exhibition prototype demonstrates the interface and workflows using fictional data only.
          </p>
        </Section>
      </div>

      <ResetDemoDialog open={resetOpen} onOpenChange={setResetOpen} />
    </div>
  );
}
