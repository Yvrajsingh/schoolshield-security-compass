import { createFileRoute } from "@tanstack/react-router";

import { DataTable, ModuleHeader, ModuleOverview, ModuleResults, Mono, SimulationPanel } from "@/components/netguardian/module-kit";
import { Section } from "@/components/netguardian/page";
import { websiteTargets } from "@/lib/netguardian/sample-data";

export const Route = createFileRoute("/website-security")({
  head: () => ({
    meta: [
      { title: "Website Security | NetGuardian" },
      { name: "description", content: "Simulated review of HTTPS, TLS certificates, security headers and DNS observations for fictional school websites." },
      { property: "og:title", content: "Website Security | NetGuardian" },
      { property: "og:description", content: "Simulated review of HTTPS, TLS certificates, security headers and DNS observations for fictional school websites." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WebsiteSecurity,
});

function WebsiteSecurity() {
  return (
    <div>
      <ModuleHeader module="website" />
      <SimulationPanel module="website" urlInput />
      <ModuleOverview module="website" />
      <div className="space-y-6">
        <Section title="Websites in scope" description="Fictional public sites used by the sample results">
          <DataTable
            rows={websiteTargets}
            rowKey={(w) => w.id}
            minWidth="min-w-[560px]"
            columns={[
              { header: "Asset ID", cell: (w) => <Mono>{w.id}</Mono> },
              { header: "Host", cell: (w) => <Mono>{w.host}</Mono> },
              { header: "Purpose", cell: (w) => w.purpose },
              { header: "Owner", cell: (w) => <span className="text-muted-foreground">{w.owner}</span> },
            ]}
          />
        </Section>
        <ModuleResults module="website" />
      </div>
    </div>
  );
}
