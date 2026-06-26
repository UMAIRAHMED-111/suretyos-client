"use client";

import * as React from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Building2,
  User,
  Download,
  ChevronRight,
  Scale,
  HeartHandshake,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/lib/export-csv";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { PRINCIPALS, PRINCIPAL_CLASSES, type Gai, type PrincipalType } from "@/lib/principals";

const ALL = "all";

const GAI_CHIP: Record<Gai, string> = {
  "On file": "bg-confirm-subtle text-confirm",
  Expiring: "bg-warning-subtle text-warning-ink",
  "Not required": "bg-secondary text-muted-foreground",
};

export const TYPE_ICON: Record<PrincipalType, LucideIcon> = {
  Individual: User,
  Company: Building2,
  "Multi-individual law firm": Scale,
  "Professional guardian": HeartHandshake,
  "Multi-individual professional guardian": Users,
};

export default function PrincipalsPage() {
  const [q, setQ] = React.useState("");
  const [cls, setCls] = React.useState(ALL);

  const filtered = PRINCIPALS.filter((p) => {
    if (cls !== ALL && p.primaryClass !== cls) return false;
    if (q.trim() && !p.name.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Users}
        title="Principals"
        info="Your clients — each with their bonds, total exposure, indemnity (GAI) status and credit tier. The obligors SuretyOS bonds on your paper."
      >
        <span className="hidden text-[0.8125rem] text-muted-foreground sm:inline">
          <span className="font-mono tabular-nums text-foreground">{PRINCIPALS.length}</span> clients
        </span>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 px-3"
          onClick={() =>
            downloadCsv(
              "suretyos-principals",
              ["Principal", "Type", "Bonds", "Exposure", "Primary class", "Indemnity", "Credit", "Client since"],
              filtered.map((p) => [p.name, p.type, p.bondCount, p.exposure, p.primaryClass, p.gai, p.creditTier, p.since]),
            )
          }
        >
          <Download className="size-4" />
          Export
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3 sm:px-6">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search principals…" className="h-9 pl-9" />
        </div>
        <Select value={cls} onValueChange={(v) => setCls(v ?? ALL)}>
          <SelectTrigger className={cn("h-9 w-auto min-w-[8rem] gap-1.5", cls !== ALL && "border-confirm/40")}>
            <span className={cn("truncate text-[0.8125rem]", cls === ALL ? "text-muted-foreground" : "font-medium text-foreground")}>
              {cls === ALL ? "Primary class" : cls}
            </span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All classes</SelectItem>
            {PRINCIPAL_CLASSES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-background">
            <tr className="border-b border-border text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              <th className="px-5 py-2.5 font-semibold sm:px-6">Principal</th>
              <th className="px-3 py-2.5 text-right font-semibold">Bonds</th>
              <th className="px-3 py-2.5 text-right font-semibold">Exposure</th>
              <th className="hidden px-3 py-2.5 font-semibold md:table-cell">Primary class</th>
              <th className="hidden px-3 py-2.5 font-semibold lg:table-cell">Indemnity</th>
              <th className="hidden px-3 py-2.5 font-semibold sm:table-cell">Credit</th>
              <th className="w-8 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.name} className="group border-b border-border/70 transition-colors hover:bg-accent/40">
                <td className="px-5 py-2.5 align-middle sm:px-6">
                  <Link href={`/principals/${p.slug}`} className="flex items-center gap-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                      {React.createElement(TYPE_ICON[p.type], { className: "size-3.5" })}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[0.875rem] font-medium text-foreground">{p.name}</div>
                      <div className="truncate text-[0.75rem] text-muted-foreground">{p.type} · client since {p.since}</div>
                    </div>
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] tabular-nums text-foreground">{p.bondCount}</td>
                <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">{p.exposure}</td>
                <td className="hidden px-3 py-2.5 align-middle text-[0.8125rem] text-muted-foreground md:table-cell">{p.primaryClass}</td>
                <td className="hidden px-3 py-2.5 align-middle lg:table-cell">
                  <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", GAI_CHIP[p.gai])}>{p.gai}</span>
                </td>
                <td className="hidden px-3 py-2.5 align-middle sm:table-cell">
                  <span className={cn("inline-flex size-5 items-center justify-center rounded-md text-[0.6875rem] font-bold",
                    p.creditTier === "A" ? "bg-confirm-subtle text-confirm" : p.creditTier === "B" ? "bg-info-subtle text-info-ink" : "bg-warning-subtle text-warning-ink")}>
                    {p.creditTier}
                  </span>
                </td>
                <td className="px-3 py-2.5 align-middle">
                  <Link href={`/principals/${p.slug}`} aria-label={`Open ${p.name}`}>
                    <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="px-6 py-14 text-center text-[0.875rem] text-muted-foreground">No principals match.</p>}
      </div>
    </div>
  );
}
