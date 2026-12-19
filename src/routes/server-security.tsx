import { createFileRoute } from "@tanstack/react-router";

import { Pill } from "@/components/netguardian/badges";
import { DataTable, ModuleHeader, ModuleOverview, ModuleResults, Mono, SimulationPanel, StateTag } from "@/components/netguardian/module-kit";
import { Section } from "@/components/netguardian/page";
import { servers } from "@/lib/netguardian/sample-data";

export const Route = createFileRoute("/server-security")({
  head: () => ({
    meta: [
      { title: "Server Security | NetGuardian" },
      { name: "description", content: "Simulated review of server operating systems, patch status, running services and firewall configuration using fictional data." },
      { property: "og:title", content: "Server Security | NetGuardian" },
      { property: "og:description", content: "Simulated review of server operating systems, patch status, running services and firewall configuration using fictional data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ServerSecurity,
});

function ServerSecurity() {
  const osGroups = [...new Set(servers.map((s) => s.os))].map((os) => ({
    os,
    count: servers.filter((s) => s.os === os).length,
    support: servers.find((s) => s.os === os)?.osSupport ?? "Supported",
  }));
  const maxPending = Math.max(...servers.map((s) => s.pendingUpdates), 1);
  return (
    <div>
      <ModuleHeader module="server" />
      <SimulationPanel module="server" />
      <ModuleOverview module="server" />
      <div className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-2">
          <Section title="Operating system summary" description="Fictional server operating systems">
            <ul className="space-y-2.5">
              {osGroups.map((g) => (
                <li key={g.os} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{g.os}</p>
                    <p className="text-xs text-muted-foreground">
                      {g.count} {g.count === 1 ? "server" : "servers"}
                    </p>
                  </div>
                  <StateTag value={g.support} />
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Update status" description="Pending updates per fictional server">
            <ul className="space-y-3.5">
              {servers.map((s) => (
                <li key={s.id}>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
                    <span className="font-medium text-foreground">{s.hostname}</span>
                    <span className="text-xs text-muted-foreground">
                      {s.pendingUpdates} pending · last patched <span className="font-mono">{s.lastPatched}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${s.pendingUpdates} updates pending`}>
                    <div
                      className={s.patchState === "Up to date" ? "h-full rounded-full bg-success" : s.patchState === "Updates pending" ? "h-full rounded-full bg-warning" : "h-full rounded-full bg-critical"}
                      style={{ width: `${Math.max(4, (s.pendingUpdates / maxPending) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        </div>
        <Section title="Server inventory" description="Fictional inventory records">
          <DataTable
            rows={servers}
            rowKey={(s) => s.id}
            minWidth="min-w-[980px]"
            columns={[
              { header: "Hostname", cell: (s) => <span className="font-medium">{s.hostname}</span> },
              { header: "Role", cell: (s) => <span className="text-muted-foreground">{s.role}</span> },
              { header: "Address", cell: (s) => <Mono>{s.address}</Mono> },
              { header: "Operating system", cell: (s) => s.os },
              { header: "Patch status", cell: (s) => <StateTag value={s.patchState} /> },
              { header: "Firewall", cell: (s) => <StateTag value={s.firewall} /> },
              {
                header: "Running services",
                cell: (s) => (
                  <div className="flex flex-wrap gap-1">
                    {s.services.map((svc) => (
                      <Pill key={svc} tone="neutral">
                        {svc}
                      </Pill>
                    ))}
                  </div>
                ),
                className: "min-w-52",
              },
            ]}
          />
        </Section>
        <ModuleResults module="server" findingsTitle="Assessment results" />
      </div>
    </div>
  );
}
