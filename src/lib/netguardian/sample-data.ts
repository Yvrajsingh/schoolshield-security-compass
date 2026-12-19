/**
 * Controlled demonstration datasets.
 *
 * Everything in this file is FICTIONAL. The organisation, hosts, addresses, vendors,
 * models and observations do not describe any real school or product. Nothing here is
 * produced by a scan: the simulation engine only copies these records into the workspace.
 */
import type { ModuleDefinition, ModuleId } from "./types";

export const DEMO_ORGANISATION = "Northfield Academy (fictional)";
export const DEMO_LABEL = "DEMONSTRATION DATA";
export const DEMO_DISCLAIMER =
  "All records shown are fictional sample data for demonstration. They do not describe any real school, system or vulnerability.";

/* ----------------------------- Inventories ----------------------------- */

export interface WebsiteTarget {
  id: string;
  host: string;
  purpose: string;
  owner: string;
}
export const websiteTargets: WebsiteTarget[] = [
  { id: "WEB-01", host: "www.northfield-academy.example", purpose: "Public school website", owner: "Communications Office" },
  { id: "WEB-02", host: "portal.northfield-academy.example", purpose: "Parent and student portal", owner: "IT Services" },
  { id: "WEB-03", host: "library.northfield-academy.example", purpose: "Library catalogue", owner: "Library Services" },
];

export interface LanDevice {
  id: string;
  hostname: string;
  type: string;
  address: string;
  segment: string;
  os: string;
  approved: boolean;
  updateState: "Up to date" | "Updates pending" | "Unsupported" | "Unknown";
}
export const lanDevices: LanDevice[] = [
  { id: "LAN-01", hostname: "ADMIN-PC-01", type: "Workstation", address: "10.20.10.21", segment: "Administration", os: "Windows 11 Pro", approved: true, updateState: "Up to date" },
  { id: "LAN-02", hostname: "ADMIN-PC-02", type: "Workstation", address: "10.20.10.22", segment: "Administration", os: "Windows 11 Pro", approved: true, updateState: "Updates pending" },
  { id: "LAN-03", hostname: "STAFFROOM-PC-04", type: "Workstation", address: "10.20.20.44", segment: "Staff", os: "Windows 10 Pro", approved: true, updateState: "Unsupported" },
  { id: "LAN-04", hostname: "LAB1-PC-01", type: "Workstation", address: "10.20.30.101", segment: "Student Lab", os: "Windows 11 Education", approved: true, updateState: "Up to date" },
  { id: "LAN-05", hostname: "LAB1-PC-02", type: "Workstation", address: "10.20.30.102", segment: "Student Lab", os: "Windows 11 Education", approved: true, updateState: "Up to date" },
  { id: "LAN-06", hostname: "LAB2-PC-07", type: "Workstation", address: "10.20.30.207", segment: "Student Lab", os: "Windows 11 Education", approved: true, updateState: "Updates pending" },
  { id: "LAN-07", hostname: "OFFICE-PRN-01", type: "Network Printer", address: "10.20.10.90", segment: "Administration", os: "Embedded firmware", approved: true, updateState: "Updates pending" },
  { id: "LAN-08", hostname: "LIB-KIOSK-02", type: "Kiosk", address: "10.20.40.12", segment: "Library", os: "ChromeOS Flex", approved: true, updateState: "Up to date" },
  { id: "LAN-09", hostname: "CCTV-NVR-01", type: "Video Recorder", address: "10.20.50.5", segment: "Facilities", os: "Embedded Linux", approved: true, updateState: "Unknown" },
  { id: "LAN-10", hostname: "UNKNOWN-DEVICE-A", type: "Unidentified", address: "10.20.20.187", segment: "Staff", os: "Not identified", approved: false, updateState: "Unknown" },
];

export interface WirelessNetwork {
  id: string;
  ssid: string;
  audience: string;
  encryption: string;
  vlan: string;
  isolation: "Enabled" | "Disabled" | "Partial";
  band: string;
}
export const wirelessNetworks: WirelessNetwork[] = [
  { id: "WL-01", ssid: "NFA-Staff", audience: "Teaching and admin staff", encryption: "WPA3-Enterprise", vlan: "VLAN 20", isolation: "Enabled", band: "5 GHz / 6 GHz" },
  { id: "WL-02", ssid: "NFA-Students", audience: "Student devices", encryption: "WPA2-Enterprise", vlan: "VLAN 30", isolation: "Enabled", band: "2.4 GHz / 5 GHz" },
  { id: "WL-03", ssid: "NFA-Guest", audience: "Visitors", encryption: "WPA2-Personal", vlan: "VLAN 60", isolation: "Partial", band: "2.4 GHz / 5 GHz" },
  { id: "WL-04", ssid: "NFA-Devices", audience: "Printers and classroom displays", encryption: "WPA2-Personal", vlan: "VLAN 50", isolation: "Disabled", band: "2.4 GHz" },
];

export interface AccessPoint {
  id: string;
  name: string;
  location: string;
  model: string;
  firmware: string;
  firmwareState: "Current" | "Update available" | "End of support";
  management: string;
  wirelessSecurity: string;
  separation: string;
  clients: number;
}
export const accessPoints: AccessPoint[] = [
  { id: "AP-01", name: "AP-MAIN-HALL", location: "Main Hall", model: "Aerowave AX-610", firmware: "7.2.4", firmwareState: "Current", management: "Controller only (HTTPS)", wirelessSecurity: "WPA3 / WPA2 mixed", separation: "Staff, student and guest VLANs", clients: 64 },
  { id: "AP-02", name: "AP-BLOCK-A-1F", location: "Block A, first floor", model: "Aerowave AX-610", firmware: "7.2.4", firmwareState: "Current", management: "Controller only (HTTPS)", wirelessSecurity: "WPA3 / WPA2 mixed", separation: "Staff, student and guest VLANs", clients: 41 },
  { id: "AP-03", name: "AP-BLOCK-B-GF", location: "Block B, ground floor", model: "Aerowave AC-420", firmware: "6.5.1", firmwareState: "Update available", management: "Controller only (HTTPS)", wirelessSecurity: "WPA2", separation: "Staff and student VLANs", clients: 37 },
  { id: "AP-04", name: "AP-LIBRARY", location: "Library", model: "Aerowave AC-420", firmware: "6.5.1", firmwareState: "Update available", management: "Local web interface enabled", wirelessSecurity: "WPA2", separation: "Student and guest VLANs", clients: 29 },
  { id: "AP-05", name: "AP-SPORTS-HALL", location: "Sports Hall", model: "Aerowave N-200", firmware: "4.1.9", firmwareState: "End of support", management: "Local web interface enabled", wirelessSecurity: "WPA2", separation: "Single flat network", clients: 12 },
];

export interface RouterDevice {
  id: string;
  name: string;
  role: string;
  model: string;
  firmware: string;
  firmwareState: "Current" | "Update available" | "End of support";
  managementPolicy: string;
  remoteManagement: string;
  segmentation: string;
}
export const routers: RouterDevice[] = [
  { id: "RTR-01", name: "EDGE-RTR-01", role: "Internet edge", model: "Corvus ER-4200", firmware: "12.4.2", firmwareState: "Current", managementPolicy: "Management VLAN only, named admin accounts", remoteManagement: "Disabled on WAN interface", segmentation: "Inter-VLAN rules reviewed this term" },
  { id: "RTR-02", name: "CORE-RTR-01", role: "Core routing", model: "Corvus CR-8100", firmware: "11.9.0", firmwareState: "Update available", managementPolicy: "Management VLAN only, shared admin account", remoteManagement: "Disabled on WAN interface", segmentation: "Student to administration traffic permitted on two rules" },
  { id: "RTR-03", name: "ANNEXE-RTR-01", role: "Annexe building uplink", model: "Corvus ER-2100", firmware: "9.3.7", firmwareState: "End of support", managementPolicy: "Reachable from staff network", remoteManagement: "Enabled on WAN interface (HTTPS)", segmentation: "Single flat network" },
];

export interface SwitchDevice {
  id: string;
  name: string;
  location: string;
  manufacturer: string;
  model: string;
  managed: boolean;
  firmware: string;
  firmwareState: "Current" | "Update available" | "End of support" | "Not applicable";
  vlanReview: string;
  portSecurity: string;
  unusedPorts: string;
}
export const switches: SwitchDevice[] = [
  { id: "SW-01", name: "CORE-SW-01", location: "Server room", manufacturer: "Halden Systems", model: "HS-4848X", managed: true, firmware: "5.8.3", firmwareState: "Current", vlanReview: "VLANs 10 to 60 defined and documented", portSecurity: "Enabled on access ports", unusedPorts: "Disabled and assigned to parking VLAN" },
  { id: "SW-02", name: "BLOCK-A-SW-01", location: "Block A comms cabinet", manufacturer: "Halden Systems", model: "HS-2448P", managed: true, firmware: "5.6.0", firmwareState: "Update available", vlanReview: "VLANs match core configuration", portSecurity: "Enabled on access ports", unusedPorts: "6 unused ports left enabled" },
  { id: "SW-03", name: "BLOCK-B-SW-01", location: "Block B comms cabinet", manufacturer: "Halden Systems", model: "HS-2448P", managed: true, firmware: "5.6.0", firmwareState: "Update available", vlanReview: "Default VLAN 1 still carries user traffic", portSecurity: "Not configured", unusedPorts: "11 unused ports left enabled" },
  { id: "SW-04", name: "LAB2-SW-01", location: "Computer Lab 2", manufacturer: "Brightlink", model: "BL-16D", managed: false, firmware: "Not applicable", firmwareState: "Not applicable", vlanReview: "Unmanaged, no VLAN support", portSecurity: "Not available", unusedPorts: "Cannot be disabled" },
];

export interface ServerRecord {
  id: string;
  hostname: string;
  role: string;
  os: string;
  osSupport: "Supported" | "Extended support" | "End of support";
  address: string;
  patchState: "Up to date" | "Updates pending" | "Significantly behind";
  pendingUpdates: number;
  lastPatched: string;
  firewall: "Enabled" | "Enabled with broad rules" | "Disabled";
  services: string[];
}
export const servers: ServerRecord[] = [
  { id: "SRV-01", hostname: "NFA-DC-01", role: "Directory services", os: "Windows Server 2022", osSupport: "Supported", address: "10.20.5.10", patchState: "Up to date", pendingUpdates: 0, lastPatched: "2026-12-08", firewall: "Enabled", services: ["Directory", "DNS", "Time"] },
  { id: "SRV-02", hostname: "NFA-FILE-01", role: "Staff and student file shares", os: "Windows Server 2019", osSupport: "Extended support", address: "10.20.5.20", patchState: "Updates pending", pendingUpdates: 7, lastPatched: "2026-10-14", firewall: "Enabled with broad rules", services: ["File sharing", "Print spooler", "Remote desktop"] },
  { id: "SRV-03", hostname: "NFA-MIS-01", role: "Management information system", os: "Windows Server 2022", osSupport: "Supported", address: "10.20.5.30", patchState: "Up to date", pendingUpdates: 1, lastPatched: "2026-12-01", firewall: "Enabled", services: ["Web application", "Database"] },
  { id: "SRV-04", hostname: "NFA-WEB-01", role: "Internal intranet", os: "Ubuntu Server 22.04 LTS", osSupport: "Supported", address: "10.20.5.40", patchState: "Updates pending", pendingUpdates: 14, lastPatched: "2026-09-30", firewall: "Enabled", services: ["Web server", "SSH", "FTP"] },
  { id: "SRV-05", hostname: "NFA-BACKUP-01", role: "Backup repository", os: "Ubuntu Server 18.04 LTS", osSupport: "End of support", address: "10.20.5.50", patchState: "Significantly behind", pendingUpdates: 63, lastPatched: "2025-11-19", firewall: "Disabled", services: ["Backup agent", "SSH", "File sharing", "Telnet"] },
];

export const TOTAL_ASSETS =
  websiteTargets.length +
  lanDevices.length +
  wirelessNetworks.length +
  accessPoints.length +
  routers.length +
  switches.length +
  servers.length;

/* ------------------------------- Modules ------------------------------- */

export const MODULES: Record<ModuleId, ModuleDefinition> = {
  website: {
    id: "website",
    name: "Website Security",
    shortName: "Website",
    route: "/website-security",
    description: "Evaluate publicly observable website security configurations.",
    summary: "HTTPS, certificates, security headers and DNS observations for public sites.",
    defaultTarget: "https://www.northfield-academy.example",
    assessmentType: "Simulated public configuration review",
    findingPrefix: "NG-WEB",
    categories: [
      { id: "https", name: "HTTPS availability", description: "Whether the site can be reached over an encrypted connection.", outcome: "Satisfactory", observation: "Sample result: the fictional site responds over HTTPS on the standard port." },
      { id: "redirect", name: "HTTP-to-HTTPS redirection", description: "Whether plain HTTP requests are upgraded to HTTPS.", outcome: "Needs Attention", observation: "Sample result: the homepage redirects, but the fictional /admissions path is served over plain HTTP." },
      { id: "tls-valid", name: "TLS certificate validity", description: "Whether the certificate is trusted and matches the hostname.", outcome: "Satisfactory", observation: "Sample result: certificate chain is complete and matches the fictional hostname." },
      { id: "tls-expiry", name: "TLS certificate expiration", description: "How long remains before the certificate expires.", outcome: "Needs Attention", observation: "Sample result: the fictional certificate expires in 19 days with no renewal automation recorded." },
      { id: "headers", name: "HTTP security headers", description: "Presence of recommended browser security headers.", outcome: "Not Satisfactory", observation: "Sample result: 2 of 6 recommended headers are present in the fictional response." },
      { id: "dns", name: "DNS configuration observations", description: "Public DNS records relevant to email and web security.", outcome: "Needs Attention", observation: "Sample result: SPF is published; the fictional DMARC policy is set to monitoring only." },
      { id: "dnssec", name: "DNSSEC observations", description: "Whether the domain's DNS responses are signed.", outcome: "Observation", observation: "Sample result: DNSSEC is not enabled for the fictional domain." },
      { id: "tech", name: "Public technology information", description: "Software details the site reveals to any visitor.", outcome: "Needs Attention", observation: "Sample result: the fictional server banner discloses a content management system version." },
    ],
    findings: [
      { id: "NG-WEB-001", title: "Content Security Policy header not present", severity: "High", verification: "Confirmed", affectedAsset: "www.northfield-academy.example", description: "The sample response for the public website does not include a Content-Security-Policy header.", evidence: "Simulated response header set lists Strict-Transport-Security and X-Content-Type-Options only.", impact: "Without a content security policy, injected scripts would run with fewer browser restrictions.", remediation: "Define a Content-Security-Policy starting in report-only mode, review the reports, then enforce it." },
      { id: "NG-WEB-002", title: "TLS certificate approaching expiry", severity: "Medium", verification: "Confirmed", affectedAsset: "portal.northfield-academy.example", description: "The sample certificate for the parent portal expires within 30 days and no automated renewal is recorded.", evidence: "Simulated certificate record shows 19 days of validity remaining.", impact: "An expired certificate would show browser warnings to parents and students and interrupt portal access.", remediation: "Renew the certificate and enable automated renewal with expiry alerts at 30 and 14 days." },
      { id: "NG-WEB-003", title: "Incomplete HTTP-to-HTTPS redirection", severity: "Medium", verification: "Requires Verification", affectedAsset: "www.northfield-academy.example/admissions", description: "One sample path is served over plain HTTP without being redirected to HTTPS.", evidence: "Simulated request log shows a 200 response over HTTP for the admissions path.", impact: "Form submissions on this path could travel unencrypted.", remediation: "Apply a site-wide redirect to HTTPS and enable HSTS with an appropriate max-age." },
      { id: "NG-WEB-004", title: "DMARC policy set to monitoring only", severity: "Low", verification: "Confirmed", affectedAsset: "northfield-academy.example (DNS)", description: "The sample DMARC record uses a policy of none, so spoofed messages are reported but not rejected.", evidence: "Simulated DNS record: v=DMARC1; p=none.", impact: "Messages impersonating the school domain are more likely to reach recipients.", remediation: "Review DMARC reports, then move the policy to quarantine and later reject." },
      { id: "NG-WEB-005", title: "Server banner discloses software version", severity: "Low", verification: "Confirmed", affectedAsset: "library.northfield-academy.example", description: "The sample response reveals the content management system and its version.", evidence: "Simulated header: X-Generator: ExampleCMS 4.2 (fictional).", impact: "Version details help an attacker match the site to known weaknesses.", remediation: "Remove version details from response headers and page metadata." },
      { id: "NG-WEB-006", title: "DNSSEC not enabled", severity: "Informational", verification: "Confirmed", affectedAsset: "northfield-academy.example (DNS)", description: "The sample domain does not publish DNSSEC records.", evidence: "Simulated lookup returned no DS record at the parent zone.", impact: "DNS responses cannot be cryptographically validated by resolvers.", remediation: "Consider enabling DNSSEC with the domain registrar when operationally practical." },
    ],
    recommendations: [
      { title: "Complete the security header set", detail: "Add Content-Security-Policy, Referrer-Policy, Permissions-Policy and frame protection to every public site.", priority: "Immediate" },
      { title: "Automate certificate renewal", detail: "Use automated issuance and alerting so no certificate reaches its final 30 days unnoticed.", priority: "Immediate" },
      { title: "Enforce HTTPS everywhere", detail: "Redirect all HTTP paths and enable HSTS once every subdomain supports HTTPS.", priority: "Planned" },
      { title: "Strengthen email authentication", detail: "Progress the DMARC policy from monitoring to enforcement after reviewing reports.", priority: "Planned" },
      { title: "Reduce public technology disclosure", detail: "Hide software versions in headers, error pages and page metadata.", priority: "Advisory" },
    ],
  },
  lan: {
    id: "lan",
    name: "LAN Security",
    shortName: "LAN",
    route: "/lan-security",
    description: "Review approved wired devices, exposed services and network segmentation.",
    summary: "Device inventory, service exposure, update state and segmentation review.",
    defaultTarget: "Approved scope: 10.20.0.0/16 (fictional)",
    assessmentType: "Simulated internal network review",
    findingPrefix: "NG-LAN",
    categories: [
      { id: "inventory", name: "Approved device inventory", description: "Devices seen on the network compared with the approved list.", outcome: "Needs Attention", observation: "Sample result: 9 of 10 fictional devices match the approved inventory; 1 is not recorded." },
      { id: "identification", name: "Device identification", description: "Whether each device can be identified by name, type and owner.", outcome: "Needs Attention", observation: "Sample result: one fictional device has no hostname, type or owner recorded." },
      { id: "exposure", name: "Service exposure observations", description: "Network services reachable from other segments.", outcome: "Not Satisfactory", observation: "Sample result: file sharing on a fictional staff workstation is reachable from the student lab segment." },
      { id: "updates", name: "Software update observations", description: "Operating system support and update state.", outcome: "Needs Attention", observation: "Sample result: 1 fictional workstation runs an unsupported operating system; 3 devices have updates pending." },
      { id: "segmentation", name: "Network segmentation review", description: "Separation between administration, staff, student and facilities networks.", outcome: "Needs Attention", observation: "Sample result: administration is separated; the fictional CCTV recorder is reachable from the staff segment." },
      { id: "services", name: "Unnecessary service observations", description: "Services that are enabled but not required for the device's role.", outcome: "Needs Attention", observation: "Sample result: a fictional printer has legacy management protocols enabled." },
    ],
    findings: [
      { id: "NG-LAN-001", title: "Unrecorded device on staff network", severity: "High", verification: "Requires Verification", affectedAsset: "UNKNOWN-DEVICE-A (10.20.20.187)", description: "A sample device is connected to the staff segment but does not appear in the approved inventory.", evidence: "Simulated inventory comparison: address 10.20.20.187 has no matching approved record.", impact: "Unmanaged devices may be unpatched or unauthorised and could be used to reach staff resources.", remediation: "Locate the device, confirm its owner, then either register it or remove it from the network." },
      { id: "NG-LAN-002", title: "File sharing reachable from student segment", severity: "High", verification: "Confirmed", affectedAsset: "STAFFROOM-PC-04 (10.20.20.44)", description: "Sample data shows a staff workstation offering file sharing that is reachable from student lab addresses.", evidence: "Simulated service list: file sharing responds to the 10.20.30.0/24 segment.", impact: "Students could attempt to access staff files directly.", remediation: "Restrict inter-segment rules so student networks cannot reach staff workstations, and disable sharing where not needed." },
      { id: "NG-LAN-003", title: "Workstation running unsupported operating system", severity: "Medium", verification: "Confirmed", affectedAsset: "STAFFROOM-PC-04 (10.20.20.44)", description: "The sample staff room workstation runs an operating system that no longer receives security updates.", evidence: "Simulated inventory record: operating system support state is Unsupported.", impact: "Newly discovered weaknesses will not be fixed on this device.", remediation: "Upgrade or replace the device, or isolate it until it can be retired." },
      { id: "NG-LAN-004", title: "Legacy management protocols enabled on printer", severity: "Medium", verification: "Confirmed", affectedAsset: "OFFICE-PRN-01 (10.20.10.90)", description: "The sample office printer has unencrypted management protocols enabled alongside its secure interface.", evidence: "Simulated service list: Telnet and unencrypted web management enabled.", impact: "Administrative credentials for the printer could be observed on the network.", remediation: "Disable legacy management protocols and keep only the encrypted management interface." },
      { id: "NG-LAN-005", title: "Facilities video recorder reachable from staff segment", severity: "Low", verification: "Requires Verification", affectedAsset: "CCTV-NVR-01 (10.20.50.5)", description: "Sample segmentation rules allow the staff network to reach the facilities recorder's management page.", evidence: "Simulated rule review: staff to facilities traffic is permitted on the management port.", impact: "More people than necessary can reach the recorder's sign-in page.", remediation: "Limit access to the recorder to named facilities and IT devices." },
      { id: "NG-LAN-006", title: "Pending updates on lab workstation", severity: "Informational", verification: "Confirmed", affectedAsset: "LAB2-PC-07 (10.20.30.207)", description: "A sample lab workstation has routine updates waiting to be installed.", evidence: "Simulated update record: 4 routine updates pending.", impact: "Minimal while updates are applied within the normal cycle.", remediation: "Confirm the device receives updates in the next maintenance window." },
    ],
    recommendations: [
      { title: "Reconcile the device inventory", detail: "Investigate unrecorded devices promptly and keep the approved inventory as the single source of truth.", priority: "Immediate" },
      { title: "Tighten rules between segments", detail: "Block student networks from staff and administration devices except for named services.", priority: "Immediate" },
      { title: "Retire unsupported systems", detail: "Plan replacement of devices that no longer receive security updates.", priority: "Planned" },
      { title: "Disable services that are not needed", detail: "Review printers and embedded devices for legacy protocols and turn them off.", priority: "Planned" },
      { title: "Keep a routine update cycle", detail: "Report on update state monthly so pending updates do not accumulate.", priority: "Advisory" },
    ],
  },
  wlan: {
    id: "wlan",
    name: "WLAN Security",
    shortName: "WLAN",
    route: "/wlan-security",
    description: "Review wireless network configuration, separation and access policies.",
    summary: "Encryption settings, staff and student separation, guest isolation and firmware.",
    defaultTarget: "Approved scope: NFA wireless networks (fictional)",
    assessmentType: "Simulated wireless configuration review",
    findingPrefix: "NG-WLAN",
    categories: [
      { id: "encryption", name: "Wireless encryption configuration", description: "Encryption standard configured for each network.", outcome: "Needs Attention", observation: "Sample result: staff network uses WPA3-Enterprise; 2 fictional networks rely on a shared passphrase." },
      { id: "separation", name: "Staff and student network separation", description: "Whether staff and student wireless traffic is kept apart.", outcome: "Satisfactory", observation: "Sample result: staff and student networks map to separate VLANs in the fictional configuration." },
      { id: "guest", name: "Guest network isolation", description: "Whether visitors are kept away from internal systems and each other.", outcome: "Not Satisfactory", observation: "Sample result: the fictional guest network can reach the internal printer range." },
      { id: "firmware", name: "Access-point firmware status", description: "Firmware currency across access points.", outcome: "Needs Attention", observation: "Sample result: 2 fictional access points have updates available; 1 is past end of support." },
      { id: "policies", name: "Wireless access policies", description: "Passphrase rotation, onboarding and acceptable-use controls.", outcome: "Needs Attention", observation: "Sample result: no rotation date is recorded for the fictional guest passphrase." },
      { id: "config", name: "Configuration review", description: "General configuration settings such as management access and legacy options.", outcome: "Needs Attention", observation: "Sample result: push-button setup is enabled on the fictional devices network." },
    ],
    findings: [
      { id: "NG-WLAN-001", title: "Guest network can reach internal printer range", severity: "High", verification: "Confirmed", affectedAsset: "NFA-Guest (VLAN 60)", description: "Sample configuration shows the guest network is only partially isolated from internal addresses.", evidence: "Simulated rule review: guest VLAN permitted to 10.20.10.90 to 10.20.10.99.", impact: "Visitors could interact with internal devices that were not intended for them.", remediation: "Apply full guest isolation so visitor devices reach the internet only." },
      { id: "NG-WLAN-002", title: "Access point past end of support", severity: "High", verification: "Confirmed", affectedAsset: "AP-SPORTS-HALL (Aerowave N-200)", description: "The sample sports hall access point runs firmware that no longer receives fixes.", evidence: "Simulated inventory record: firmware 4.1.9, support state End of support.", impact: "Weaknesses in this device will remain unfixed.", remediation: "Replace the access point with a supported model and remove it from service." },
      { id: "NG-WLAN-003", title: "Shared passphrase on devices network", severity: "Medium", verification: "Confirmed", affectedAsset: "NFA-Devices (VLAN 50)", description: "The sample devices network uses a single shared passphrase with client isolation disabled.", evidence: "Simulated configuration: WPA2-Personal, client isolation Disabled.", impact: "Anyone who learns the passphrase can join and reach the other devices on that network.", remediation: "Use per-device credentials where supported, enable isolation and rotate the passphrase." },
      { id: "NG-WLAN-004", title: "Push-button setup enabled", severity: "Medium", verification: "Requires Verification", affectedAsset: "NFA-Devices (VLAN 50)", description: "Sample configuration shows push-button wireless setup is enabled on the devices network.", evidence: "Simulated configuration review: push-button setup flag set to Enabled.", impact: "A person with physical access to an access point could join a device without the passphrase.", remediation: "Disable push-button setup on all networks." },
      { id: "NG-WLAN-005", title: "Guest passphrase rotation not recorded", severity: "Low", verification: "Confirmed", affectedAsset: "NFA-Guest (VLAN 60)", description: "No rotation date is recorded for the sample guest passphrase.", evidence: "Simulated policy record: last rotation field is empty.", impact: "Former visitors may retain access for longer than intended.", remediation: "Rotate the guest passphrase each term or move to time-limited visitor vouchers." },
      { id: "NG-WLAN-006", title: "Firmware updates available on two access points", severity: "Low", verification: "Confirmed", affectedAsset: "AP-BLOCK-B-GF, AP-LIBRARY", description: "Two sample access points are one release behind the current firmware.", evidence: "Simulated inventory record: firmware 6.5.1, state Update available.", impact: "Fixes and improvements in the current release are not yet applied.", remediation: "Schedule the firmware update in the next maintenance window." },
    ],
    recommendations: [
      { title: "Fully isolate the guest network", detail: "Visitors should reach the internet only, with client-to-client traffic blocked.", priority: "Immediate" },
      { title: "Replace unsupported access points", detail: "Remove end-of-support hardware and keep a replacement schedule.", priority: "Immediate" },
      { title: "Move shared-passphrase networks to stronger authentication", detail: "Prefer enterprise authentication or per-device credentials.", priority: "Planned" },
      { title: "Adopt a passphrase rotation policy", detail: "Record rotation dates and rotate guest access every term.", priority: "Planned" },
      { title: "Standardise access-point configuration", detail: "Apply one reviewed configuration template through the controller.", priority: "Advisory" },
    ],
  },
  infrastructure: {
    id: "infrastructure",
    name: "Infrastructure Security",
    shortName: "Infrastructure",
    route: "/infrastructure-security",
    description: "Review routers, switches and access points for firmware and configuration posture.",
    summary: "Firmware status, management access, VLAN and port security review.",
    defaultTarget: "Approved scope: network infrastructure inventory (fictional)",
    assessmentType: "Simulated infrastructure configuration review",
    findingPrefix: "NG-INF",
    categories: [
      { id: "router-firmware", name: "Router firmware status", description: "Firmware currency and support state for routers.", outcome: "Not Satisfactory", observation: "Sample result: 1 of 3 fictional routers is past end of support." },
      { id: "router-mgmt", name: "Management access policy", description: "Who can reach device management interfaces and how.", outcome: "Needs Attention", observation: "Sample result: one fictional router uses a shared administrator account." },
      { id: "remote-mgmt", name: "Remote management configuration", description: "Whether management is reachable from the internet.", outcome: "Not Satisfactory", observation: "Sample result: remote management is enabled on the fictional annexe router." },
      { id: "switch-vlan", name: "Switch VLAN configuration review", description: "VLAN design and use of the default VLAN.", outcome: "Needs Attention", observation: "Sample result: one fictional switch carries user traffic on the default VLAN." },
      { id: "switch-ports", name: "Port security and unused ports", description: "Port security settings and state of unused ports.", outcome: "Needs Attention", observation: "Sample result: 17 unused ports are enabled across 2 fictional switches." },
      { id: "ap-config", name: "Access-point management and separation", description: "Management access and network separation on access points.", outcome: "Needs Attention", observation: "Sample result: 2 fictional access points expose a local management page." },
    ],
    findings: [
      { id: "NG-INF-001", title: "Remote management enabled on internet-facing router", severity: "Critical", verification: "Confirmed", affectedAsset: "ANNEXE-RTR-01 (Corvus ER-2100)", description: "The sample annexe router allows its management page to be reached from its internet-facing interface.", evidence: "Simulated configuration: remote management Enabled on WAN interface (HTTPS).", impact: "Anyone on the internet could attempt to sign in to the router.", remediation: "Disable remote management on the internet-facing interface and manage the router through the management network or a VPN." },
      { id: "NG-INF-002", title: "Router past end of support", severity: "High", verification: "Confirmed", affectedAsset: "ANNEXE-RTR-01 (Corvus ER-2100)", description: "The sample annexe router runs firmware that no longer receives security fixes.", evidence: "Simulated inventory record: firmware 9.3.7, support state End of support.", impact: "Weaknesses in the router will remain unfixed.", remediation: "Replace the router with a supported model." },
      { id: "NG-INF-003", title: "Port security not configured on access switch", severity: "Medium", verification: "Confirmed", affectedAsset: "BLOCK-B-SW-01 (Halden HS-2448P)", description: "The sample Block B switch has no port security and leaves unused ports enabled.", evidence: "Simulated configuration review: port security Not configured; 11 unused ports enabled.", impact: "Someone could plug an unapproved device into a spare wall socket and join the network.", remediation: "Enable port security on access ports and disable unused ports or place them in a parking VLAN." },
      { id: "NG-INF-004", title: "User traffic carried on default VLAN", severity: "Medium", verification: "Requires Verification", affectedAsset: "BLOCK-B-SW-01 (Halden HS-2448P)", description: "The sample switch still carries user traffic on the default VLAN.", evidence: "Simulated VLAN table: 14 access ports assigned to VLAN 1.", impact: "Devices that should be separated may share one network.", remediation: "Move user ports to their intended VLANs and leave the default VLAN unused." },
      { id: "NG-INF-005", title: "Shared administrator account on core router", severity: "Medium", verification: "Confirmed", affectedAsset: "CORE-RTR-01 (Corvus CR-8100)", description: "The sample core router is managed through one shared administrator account.", evidence: "Simulated account list: single account named admin.", impact: "Changes cannot be traced to an individual.", remediation: "Create named administrator accounts and remove the shared account." },
      { id: "NG-INF-006", title: "Unmanaged switch in computer lab", severity: "Low", verification: "Confirmed", affectedAsset: "LAB2-SW-01 (Brightlink BL-16D)", description: "A sample unmanaged switch is in use, so VLANs and port controls cannot be applied.", evidence: "Simulated inventory record: classification Unmanaged.", impact: "Network controls stop at the wall socket that feeds this switch.", remediation: "Replace with a managed switch when the lab is next refreshed." },
    ],
    recommendations: [
      { title: "Remove internet-facing management", detail: "No router, switch or access point should offer its management page to the internet.", priority: "Immediate" },
      { title: "Replace end-of-support hardware", detail: "Budget for and schedule replacement of devices without vendor support.", priority: "Immediate" },
      { title: "Harden switch access ports", detail: "Enable port security, disable unused ports and retire the default VLAN.", priority: "Planned" },
      { title: "Use named administrator accounts", detail: "Each administrator should sign in with their own account so changes are traceable.", priority: "Planned" },
      { title: "Keep a firmware update calendar", detail: "Review firmware releases each term and record when updates are applied.", priority: "Advisory" },
    ],
  },
  server: {
    id: "server",
    name: "Server Security",
    shortName: "Server",
    route: "/server-security",
    description: "Review server operating systems, updates, services and firewall configuration.",
    summary: "Operating system support, patch state, running services and firewall review.",
    defaultTarget: "Approved scope: server inventory 10.20.5.0/24 (fictional)",
    assessmentType: "Simulated server configuration review",
    findingPrefix: "NG-SRV",
    categories: [
      { id: "os", name: "Operating system information", description: "Operating system versions and vendor support state.", outcome: "Not Satisfactory", observation: "Sample result: 1 of 5 fictional servers runs an operating system past end of support." },
      { id: "patch", name: "Patch and update status", description: "How current each server is with security updates.", outcome: "Needs Attention", observation: "Sample result: 85 updates pending across 4 fictional servers." },
      { id: "services", name: "Running services", description: "Services running on each server compared with its role.", outcome: "Needs Attention", observation: "Sample result: 16 services recorded; 3 are not required for the server's role." },
      { id: "vulns", name: "Known vulnerability observations", description: "Published advisories that apply to installed software.", outcome: "Needs Attention", observation: "Sample result: 2 fictional advisories (DEMO-ADV-0001, DEMO-ADV-0002) apply to the backup server." },
      { id: "firewall", name: "Firewall configuration", description: "Host firewall state and rule breadth.", outcome: "Not Satisfactory", observation: "Sample result: the host firewall is disabled on 1 fictional server and broadly open on another." },
      { id: "exposure", name: "Unnecessary service exposure", description: "Services reachable from networks that do not need them.", outcome: "Needs Attention", observation: "Sample result: remote desktop on the fictional file server is reachable from the student segment." },
      { id: "config", name: "Security configuration review", description: "Baseline settings such as logging, accounts and remote access.", outcome: "Needs Attention", observation: "Sample result: password sign-in is permitted for remote administration on 2 fictional servers." },
    ],
    findings: [
      { id: "NG-SRV-001", title: "Backup server operating system past end of support", severity: "Critical", verification: "Confirmed", affectedAsset: "NFA-BACKUP-01 (10.20.5.50)", description: "The sample backup server runs an operating system release that no longer receives security updates.", evidence: "Simulated inventory record: Ubuntu Server 18.04 LTS, support state End of support, 63 updates pending.", impact: "The system holding backup copies of school data cannot be kept secure.", remediation: "Migrate the backup repository to a supported operating system release." },
      { id: "NG-SRV-002", title: "Host firewall disabled on backup server", severity: "High", verification: "Confirmed", affectedAsset: "NFA-BACKUP-01 (10.20.5.50)", description: "The sample backup server has its host firewall turned off.", evidence: "Simulated configuration record: firewall state Disabled.", impact: "Every service on the server is reachable from any network that can route to it.", remediation: "Enable the host firewall and allow only the backup and management services from named sources." },
      { id: "NG-SRV-003", title: "Unencrypted remote access service enabled", severity: "High", verification: "Requires Verification", affectedAsset: "NFA-BACKUP-01 (10.20.5.50)", description: "Sample data shows Telnet enabled on the backup server alongside SSH.", evidence: "Simulated service list: Telnet listed as running.", impact: "Administrator credentials used over this service would travel unencrypted.", remediation: "Disable Telnet and use SSH with key-based sign-in only." },
      { id: "NG-SRV-004", title: "Remote desktop reachable from student segment", severity: "Medium", verification: "Confirmed", affectedAsset: "NFA-FILE-01 (10.20.5.20)", description: "The sample file server accepts remote desktop connections from student network addresses.", evidence: "Simulated firewall rule: remote desktop allowed from 10.20.0.0/16.", impact: "Students could attempt to sign in to the file server directly.", remediation: "Restrict remote desktop to the IT management network." },
      { id: "NG-SRV-005", title: "Security updates pending on intranet server", severity: "Medium", verification: "Confirmed", affectedAsset: "NFA-WEB-01 (10.20.5.40)", description: "The sample intranet server has security updates that have been pending for more than 60 days.", evidence: "Simulated update record: 14 updates pending, last patched 2026-09-30.", impact: "Known weaknesses remain on the server longer than necessary.", remediation: "Apply pending updates and add the server to the monthly update schedule." },
      { id: "NG-SRV-006", title: "File transfer service not required for role", severity: "Low", verification: "Confirmed", affectedAsset: "NFA-WEB-01 (10.20.5.40)", description: "The sample intranet server runs an FTP service that is not part of its recorded role.", evidence: "Simulated service list: FTP listed as running.", impact: "An extra service increases what has to be maintained and protected.", remediation: "Confirm whether the service is needed and remove it if not." },
      { id: "NG-SRV-007", title: "Print spooler enabled on file server", severity: "Informational", verification: "Confirmed", affectedAsset: "NFA-FILE-01 (10.20.5.20)", description: "The sample file server has the print spooler enabled although printing is handled elsewhere.", evidence: "Simulated service list: Print spooler listed as running.", impact: "Low; the service adds to the maintenance surface.", remediation: "Disable the print spooler if the server does not share printers." },
    ],
    recommendations: [
      { title: "Migrate off unsupported operating systems", detail: "Prioritise servers that hold backups or personal data.", priority: "Immediate" },
      { title: "Enable and tighten host firewalls", detail: "Every server should allow only the services its role requires, from named networks.", priority: "Immediate" },
      { title: "Remove unencrypted and unneeded services", detail: "Disable legacy remote access and services outside each server's role.", priority: "Planned" },
      { title: "Adopt a monthly update schedule", detail: "Track pending updates per server and report exceptions.", priority: "Planned" },
      { title: "Agree a server configuration baseline", detail: "Document expected logging, account and remote access settings and review against them each term.", priority: "Advisory" },
    ],
  },
};

export const MODULE_ORDER: ModuleId[] = ["website", "lan", "wlan", "infrastructure", "server"];

export const PLANNED_TOOLS: { name: string; purpose: string }[] = [
  { name: "Nmap", purpose: "Approved host and service discovery" },
  { name: "Greenbone / OpenVAS", purpose: "Vulnerability assessment" },
  { name: "Lynis", purpose: "Server configuration auditing" },
  { name: "Wireshark", purpose: "Authorised traffic analysis" },
  { name: "SSL Labs", purpose: "TLS configuration grading" },
  { name: "SecurityHeaders", purpose: "HTTP header review" },
  { name: "DNSViz", purpose: "DNS and DNSSEC visualisation" },
  { name: "WhatWeb", purpose: "Public technology identification" },
];

export const PLANNED_ENTITIES: { table: string; purpose: string }[] = [
  { table: "profiles", purpose: "User display details linked to an account" },
  { table: "assets", purpose: "Approved inventory across all modules" },
  { table: "assessment_sessions", purpose: "One row per assessment run" },
  { table: "assessment_results", purpose: "Category outcomes for a session" },
  { table: "findings", purpose: "Findings with severity, status and verification" },
  { table: "reports", purpose: "Generated reports and their contents" },
  { table: "approved_scopes", purpose: "Targets an administrator has authorised" },
  { table: "audit_logs", purpose: "Who did what and when" },
];

export const ROLE_PERMISSIONS: {
  role: "Admin" | "IT Staff" | "Viewer";
  summary: string;
  permissions: Record<string, boolean>;
}[] = [
  {
    role: "Admin",
    summary: "Full application administration.",
    permissions: { "View reports and summaries": true, "Run authorised assessments": true, "Manage findings": true, "Approve assessment scopes": true, "Manage users and settings": true },
  },
  {
    role: "IT Staff",
    summary: "Manage authorised assessments and findings.",
    permissions: { "View reports and summaries": true, "Run authorised assessments": true, "Manage findings": true, "Approve assessment scopes": false, "Manage users and settings": false },
  },
  {
    role: "Viewer",
    summary: "Read-only access to reports and assessment summaries.",
    permissions: { "View reports and summaries": true, "Run authorised assessments": false, "Manage findings": false, "Approve assessment scopes": false, "Manage users and settings": false },
  },
];
