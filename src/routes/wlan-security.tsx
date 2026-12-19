import { createFileRoute } from "@tanstack/react-router";

import { DataTable, ModuleHeader, ModuleOverview, ModuleResults, Mono, SimulationPanel, StatTile, StateTag } from "@/components/netguardian/module-kit";
import { Section } from "@/components/netguardian/page";
import { accessPoints, wirelessNetworks } from "@/lib/netguardian/sample-data";

export const Route = createFileRoute("/wlan-security")({
  head: () => ({
    meta: [
      { title: "WLAN Security | NetGuardian" },
      { name: "description", content: "Simulated review of wireless encryption, staff and student separation, guest isolation and access-point firmware using fictional data." },
      { property: "og:title", content: "WLAN Security | NetGuardian" },
      { property: "og:description", content: "Simulated review of wireless encryption, staff and student separation, guest isolation and access-point firmware using fictional data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WlanSecurity,
});

function WlanSecurity() {
  return (
    <div>
      <ModuleHeader module="wlan" />
      <SimulationPanel module="wlan" />
      <ModuleOverview module="wlan" />
      <div className="space-y-6">
        <Section title="Access-point summary" description="Fictional access points">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Access points" value={accessPoints.length} hint="Across 5 locations" />
            <StatTile label="Firmware current" value={accessPoints.filter((a) => a.firmwareState === "Current").length} hint="On the latest release" />
            <StatTile label="Update available" value={accessPoints.filter((a) => a.firmwareState === "Update available").length} hint="One release behind" />
            <StatTile label="End of support" value={accessPoints.filter((a) => a.firmwareState === "End of support").length} hint="No longer receives fixes" />
          </div>
          <div className="mt-5">
            <DataTable
              rows={accessPoints}
              rowKey={(a) => a.id}
              minWidth="min-w-[760px]"
              columns={[
                { header: "Name", cell: (a) => <span className="font-medium">{a.name}</span> },
                { header: "Location", cell: (a) => <span className="text-muted-foreground">{a.location}</span> },
                { header: "Model", cell: (a) => a.model },
                { header: "Firmware", cell: (a) => <Mono>{a.firmware}</Mono> },
                { header: "Firmware status", cell: (a) => <StateTag value={a.firmwareState} /> },
                { header: "Sample clients", cell: (a) => <Mono>{a.clients}</Mono> },
              ]}
            />
          </div>
        </Section>
        <Section title="Wireless network inventory" description="Fictional wireless networks">
          <DataTable
            rows={wirelessNetworks}
            rowKey={(w) => w.id}
            minWidth="min-w-[760px]"
            columns={[
              { header: "Network name", cell: (w) => <span className="font-medium">{w.ssid}</span> },
              { header: "Audience", cell: (w) => <span className="text-muted-foreground">{w.audience}</span> },
              { header: "Encryption", cell: (w) => <Mono>{w.encryption}</Mono> },
              { header: "VLAN", cell: (w) => <Mono>{w.vlan}</Mono> },
              { header: "Client isolation", cell: (w) => <StateTag value={w.isolation} /> },
              { header: "Band", cell: (w) => <span className="text-muted-foreground">{w.band}</span> },
            ]}
          />
        </Section>
        <ModuleResults module="wlan" categoriesTitle="Configuration review" />
      </div>
    </div>
  );
}
