import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Pill } from "@/components/netguardian/badges";
import { DataTable, ModuleHeader, ModuleOverview, ModuleResults, Mono, SimulationPanel, StateTag } from "@/components/netguardian/module-kit";
import { Section } from "@/components/netguardian/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { accessPoints, routers, switches } from "@/lib/netguardian/sample-data";

export const Route = createFileRoute("/infrastructure-security")({
  head: () => ({
    meta: [
      { title: "Infrastructure Security | NetGuardian" },
      { name: "description", content: "Simulated firmware, management access, VLAN and port security review of fictional routers, switches and access points." },
      { property: "og:title", content: "Infrastructure Security | NetGuardian" },
      { property: "og:description", content: "Simulated firmware, management access, VLAN and port security review of fictional routers, switches and access points." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InfrastructureSecurity,
});

function ReviewCard({ name, subtitle, tag, rows }: { name: string; subtitle: string; tag: ReactNode; rows: [string, string][] }) {
  return (
    <article className="rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-sans text-sm font-semibold text-foreground">{name}</h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {tag}
      </div>
      <dl className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="text-foreground">{v}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function InfrastructureSecurity() {
  return (
    <div>
      <ModuleHeader module="infrastructure" />
      <SimulationPanel module="infrastructure" />
      <ModuleOverview module="infrastructure" />
      <div className="space-y-6">
        <Tabs defaultValue="routers">
          <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto bg-card p-1 sm:w-auto">
            <TabsTrigger value="routers">Routers ({routers.length})</TabsTrigger>
            <TabsTrigger value="switches">Switches ({switches.length})</TabsTrigger>
            <TabsTrigger value="access-points">Access Points ({accessPoints.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="routers" className="mt-4 space-y-6">
            <Section title="Router inventory" description="Fictional inventory records">
              <DataTable
                rows={routers}
                rowKey={(r) => r.id}
                minWidth="min-w-[720px]"
                columns={[
                  { header: "Asset ID", cell: (r) => <Mono>{r.id}</Mono> },
                  { header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
                  { header: "Role", cell: (r) => <span className="text-muted-foreground">{r.role}</span> },
                  { header: "Model", cell: (r) => r.model },
                  { header: "Firmware", cell: (r) => <Mono>{r.firmware}</Mono> },
                  { header: "Firmware status", cell: (r) => <StateTag value={r.firmwareState} /> },
                ]}
              />
            </Section>
            <Section title="Router configuration review" description="Sample configuration review examples">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {routers.map((r) => (
                  <ReviewCard
                    key={r.id}
                    name={r.name}
                    subtitle={r.model}
                    tag={<StateTag value={r.firmwareState} />}
                    rows={[
                      ["Management access policy", r.managementPolicy],
                      ["Remote management configuration", r.remoteManagement],
                      ["Network segmentation observations", r.segmentation],
                    ]}
                  />
                ))}
              </div>
            </Section>
          </TabsContent>

          <TabsContent value="switches" className="mt-4 space-y-6">
            <Section title="Switch inventory" description="Fictional inventory records">
              <DataTable
                rows={switches}
                rowKey={(s) => s.id}
                minWidth="min-w-[820px]"
                columns={[
                  { header: "Asset ID", cell: (s) => <Mono>{s.id}</Mono> },
                  { header: "Name", cell: (s) => <span className="font-medium">{s.name}</span> },
                  { header: "Manufacturer", cell: (s) => s.manufacturer },
                  { header: "Model", cell: (s) => <Mono>{s.model}</Mono> },
                  { header: "Classification", cell: (s) => (s.managed ? <Pill tone="success">Managed</Pill> : <Pill tone="warning">Unmanaged</Pill>) },
                  { header: "Firmware", cell: (s) => <Mono>{s.firmware}</Mono> },
                  { header: "Firmware status", cell: (s) => <StateTag value={s.firmwareState} /> },
                ]}
              />
            </Section>
            <Section title="Switch configuration review" description="Sample configuration review examples">
              <div className="grid gap-4 md:grid-cols-2">
                {switches.map((s) => (
                  <ReviewCard
                    key={s.id}
                    name={s.name}
                    subtitle={`${s.manufacturer} ${s.model} · ${s.location}`}
                    tag={s.managed ? <Pill tone="success">Managed</Pill> : <Pill tone="warning">Unmanaged</Pill>}
                    rows={[
                      ["VLAN configuration review", s.vlanReview],
                      ["Port security configuration review", s.portSecurity],
                      ["Unused port configuration observations", s.unusedPorts],
                    ]}
                  />
                ))}
              </div>
            </Section>
          </TabsContent>

          <TabsContent value="access-points" className="mt-4 space-y-6">
            <Section title="Access-point inventory" description="Fictional inventory records">
              <DataTable
                rows={accessPoints}
                rowKey={(a) => a.id}
                minWidth="min-w-[700px]"
                columns={[
                  { header: "Asset ID", cell: (a) => <Mono>{a.id}</Mono> },
                  { header: "Name", cell: (a) => <span className="font-medium">{a.name}</span> },
                  { header: "Location", cell: (a) => <span className="text-muted-foreground">{a.location}</span> },
                  { header: "Model", cell: (a) => a.model },
                  { header: "Firmware", cell: (a) => <Mono>{a.firmware}</Mono> },
                  { header: "Firmware status", cell: (a) => <StateTag value={a.firmwareState} /> },
                ]}
              />
            </Section>
            <Section title="Access-point configuration review" description="Sample configuration review examples">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {accessPoints.map((a) => (
                  <ReviewCard
                    key={a.id}
                    name={a.name}
                    subtitle={`${a.model} · ${a.location}`}
                    tag={<StateTag value={a.firmwareState} />}
                    rows={[
                      ["Management access", a.management],
                      ["Wireless security configuration", a.wirelessSecurity],
                      ["Network separation", a.separation],
                    ]}
                  />
                ))}
              </div>
            </Section>
          </TabsContent>
        </Tabs>
        <ModuleResults module="infrastructure" />
      </div>
    </div>
  );
}
