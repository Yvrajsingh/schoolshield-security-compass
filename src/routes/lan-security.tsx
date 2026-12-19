import { createFileRoute } from "@tanstack/react-router";

import { Pill } from "@/components/netguardian/badges";
import { DataTable, ModuleHeader, ModuleOverview, ModuleResults, Mono, SimulationPanel, StatTile, StateTag } from "@/components/netguardian/module-kit";
import { Section } from "@/components/netguardian/page";
import { lanDevices } from "@/lib/netguardian/sample-data";

export const Route = createFileRoute("/lan-security")({
  head: () => ({
    meta: [
      { title: "LAN Security | NetGuardian" },
      { name: "description", content: "Simulated review of approved wired devices, service exposure, update state and network segmentation using fictional data." },
      { property: "og:title", content: "LAN Security | NetGuardian" },
      { property: "og:description", content: "Simulated review of approved wired devices, service exposure, update state and network segmentation using fictional data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LanSecurity,
});

function LanSecurity() {
  const segments = new Set(lanDevices.map((d) => d.segment)).size;
  return (
    <div>
      <ModuleHeader module="lan" />
      <SimulationPanel module="lan" />
      <ModuleOverview module="lan" />
      <div className="space-y-6">
        <Section title="Device summary" description="Fictional devices on the wired network">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Devices recorded" value={lanDevices.length} hint={`Across ${segments} segments`} />
            <StatTile label="Approved" value={lanDevices.filter((d) => d.approved).length} hint="Match the approved inventory" />
            <StatTile label="Not approved" value={lanDevices.filter((d) => !d.approved).length} hint="Require investigation" />
            <StatTile label="Updates outstanding" value={lanDevices.filter((d) => d.updateState === "Updates pending" || d.updateState === "Unsupported").length} hint="Pending or unsupported" />
          </div>
        </Section>
        <Section title="Approved asset inventory" description="Fictional inventory records">
          <DataTable
            rows={lanDevices}
            rowKey={(d) => d.id}
            minWidth="min-w-[860px]"
            columns={[
              { header: "Asset ID", cell: (d) => <Mono>{d.id}</Mono> },
              { header: "Hostname", cell: (d) => <span className="font-medium">{d.hostname}</span> },
              { header: "Type", cell: (d) => d.type },
              { header: "Address", cell: (d) => <Mono>{d.address}</Mono> },
              { header: "Segment", cell: (d) => <span className="text-muted-foreground">{d.segment}</span> },
              { header: "Operating system", cell: (d) => <span className="text-muted-foreground">{d.os}</span> },
              { header: "Inventory", cell: (d) => (d.approved ? <Pill tone="success">Approved</Pill> : <Pill tone="critical">Not approved</Pill>) },
              { header: "Updates", cell: (d) => <StateTag value={d.updateState} /> },
            ]}
          />
        </Section>
        <ModuleResults module="lan" />
      </div>
    </div>
  );
}
