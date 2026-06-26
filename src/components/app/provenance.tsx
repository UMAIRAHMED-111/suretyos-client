import { Mail, Database, CalendarClock, Globe, PanelRightOpen } from "lucide-react";
import type { ProvenanceKind } from "@/lib/console-data";

const ICONS: Record<ProvenanceKind, typeof Mail> = {
  email: Mail,
  ams: Database,
  schedule: CalendarClock,
  web: Globe,
  portal: PanelRightOpen,
};

export function ProvenanceIcon({ kind }: { kind: ProvenanceKind }) {
  const Icon = ICONS[kind];
  return <Icon className="size-3.5 shrink-0" />;
}
