import { Globe, Network, Router, Server, Wifi, type LucideIcon } from "lucide-react";

import type { ModuleId } from "@/lib/netguardian/types";

export const MODULE_ICONS: Record<ModuleId, LucideIcon> = {
  website: Globe,
  lan: Network,
  wlan: Wifi,
  infrastructure: Router,
  server: Server,
};
