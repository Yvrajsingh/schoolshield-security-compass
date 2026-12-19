import { ClipboardList, FileText, History, LayoutDashboard, Settings, type LucideIcon } from "lucide-react";

import { MODULES, MODULE_ORDER } from "@/lib/netguardian/sample-data";
import { MODULE_ICONS } from "./module-icons";

export type AppPath =
  | "/"
  | "/website-security"
  | "/lan-security"
  | "/wlan-security"
  | "/infrastructure-security"
  | "/server-security"
  | "/findings"
  | "/reports"
  | "/history"
  | "/settings";

export interface NavItem {
  title: string;
  to: AppPath;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Overview", to: "/", icon: LayoutDashboard },
  ...MODULE_ORDER.map((id) => ({ title: MODULES[id].name, to: MODULES[id].route, icon: MODULE_ICONS[id] })),
  { title: "Findings", to: "/findings", icon: ClipboardList },
  { title: "Reports", to: "/reports", icon: FileText },
  { title: "Assessment History", to: "/history", icon: History },
  { title: "Settings", to: "/settings", icon: Settings },
];

export function titleForPath(pathname: string): string {
  return NAV_ITEMS.find((i) => i.to === pathname)?.title ?? "NetGuardian";
}
