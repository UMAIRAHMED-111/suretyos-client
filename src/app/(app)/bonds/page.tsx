"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpenText, Search, X, Download, ChevronRight } from "lucide-react";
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
import {
  BONDS,
  CARRIERS,
  BOND_STATUSES,
  BOND_CLASSES,
  LEDGER_STATS,
  type BondRow,
  type BondStatus,
} from "@/lib/bonds";

const ALL = "all";

const STATUS_CHIP: Record<BondStatus, string> = {
  Active: "bg-confirm-subtle text-confirm",
  Renewing: "bg-warning-subtle text-warning-ink",
  Expired: "bg-secondary text-muted-foreground",
  Cancelled: "bg-secondary text-muted-foreground",
};

export default function BondLedgerPage() {
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState(ALL);
  const [cls, setCls] = React.useState(ALL);
  const [carrier, setCarrier] = React.useState(ALL);

  const filtered = React.useMemo(() => {
    const query = q.trim().toLowerCase();
    return BONDS.filter((b) => {
      if (status !== ALL && b.status !== status) return false;
      if (cls !== ALL && b.bondClass !== cls) return false;
      if (carrier !== ALL && b.carrier !== carrier) return false;
      if (query) {
        const hay = `${b.id} ${b.principal} ${b.bondTypeName} ${b.carrier}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [q, status, cls, carrier]);

  const activeFilters = [status, cls, carrier].filter((v) => v !== ALL).length + (q ? 1 : 0);

  const stats = [
    { label: "Bonds in force", value: LEDGER_STATS.total.toLocaleString() },
    { label: "Renewing ≤ 90d", value: LEDGER_STATS.renewing, hot: true },
    { label: "Active exposure", value: LEDGER_STATS.exposure, mono: true },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={BookOpenText}
        title="Bond Ledger"
        info="The system-of-record view of every bond in force — status, carrier, penal sum and expiry. Search, filter and export the whole book."
      >
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 px-3"
          onClick={() =>
            downloadCsv(
              "suretyos-bond-ledger",
              ["Bond", "Principal", "Bond type", "Class", "Penal sum", "Carrier", "Status", "Effective", "Expiry"],
              filtered.map((b) => [b.id, b.principal, b.bondTypeName, b.bondClass, b.penalSum, b.carrier, b.status, b.effective, b.expiry]),
            )
          }
        >
          <Download className="size-4" />
          Export
        </Button>
      </PageHeader>

      {/* Stats */}
      <div className="flex flex-wrap gap-x-8 gap-y-2 border-b border-border px-5 py-3 sm:px-6">
        {stats.map((s) => (
          <div key={s.label} className="flex items-baseline gap-2">
            <span className="text-[0.8125rem] text-muted-foreground">{s.label}</span>
            <span className={cn("text-[0.9375rem] font-semibold tabular-nums", s.hot ? "text-warning-ink" : "text-foreground", s.mono && "font-mono")}>
              {s.value}
            </span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3 sm:px-6">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bond #, principal, carrier…" className="h-9 pl-9" />
        </div>
        <FilterSelect value={status} onChange={setStatus} placeholder="Status" options={BOND_STATUSES} />
        <FilterSelect value={cls} onChange={setCls} placeholder="Class" options={BOND_CLASSES} />
        <FilterSelect value={carrier} onChange={setCarrier} placeholder="Carrier" options={CARRIERS} />
        {activeFilters > 0 && (
          <button
            onClick={() => { setQ(""); setStatus(ALL); setCls(ALL); setCarrier(ALL); }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-3.5" /> Clear
          </button>
        )}
        <span className="ml-auto text-[0.8125rem] text-muted-foreground">
          <span className="font-mono tabular-nums text-foreground">{filtered.length}</span> bonds
        </span>
      </div>

      {/* Ledger table */}
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-background">
            <tr className="border-b border-border text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              <th className="px-5 py-2.5 font-semibold sm:px-6">Bond #</th>
              <th className="px-3 py-2.5 font-semibold">Principal</th>
              <th className="hidden px-3 py-2.5 font-semibold lg:table-cell">Carrier</th>
              <th className="px-3 py-2.5 text-right font-semibold">Penal sum</th>
              <th className="px-3 py-2.5 font-semibold">Status</th>
              <th className="hidden px-3 py-2.5 font-semibold sm:table-cell">Expiry</th>
              <th className="w-8 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <Row key={b.id} bond={b} />
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-6 py-14 text-center text-[0.875rem] text-muted-foreground">No bonds match these filters.</p>
        )}
      </div>
    </div>
  );
}

function Row({ bond: b }: { bond: BondRow }) {
  return (
    <tr className="group border-b border-border/70 transition-colors hover:bg-accent/40">
      <td className="px-5 py-2.5 align-middle sm:px-6">
        <Link href={`/bonds/${b.id}`} className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{b.id}</Link>
      </td>
      <td className="px-3 py-2.5 align-middle">
        <Link href={`/bonds/${b.id}`} className="block">
          <div className="text-[0.875rem] font-medium text-foreground">{b.principal}</div>
          <div className="truncate text-[0.75rem] text-muted-foreground">{b.bondTypeName}</div>
        </Link>
      </td>
      <td className="hidden px-3 py-2.5 align-middle text-[0.8125rem] text-muted-foreground lg:table-cell">{b.carrier}</td>
      <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">{b.penalSum}</td>
      <td className="px-3 py-2.5 align-middle">
        <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", STATUS_CHIP[b.status])}>
          {b.status}
        </span>
      </td>
      <td className="hidden px-3 py-2.5 align-middle sm:table-cell">
        {b.status === "Renewing" ? (
          <span className="text-[0.8125rem] font-medium text-warning-ink">in {b.expiresInDays}d · {b.expiry}</span>
        ) : (
          <span className="text-[0.8125rem] text-muted-foreground">{b.expiry}</span>
        )}
      </td>
      <td className="px-3 py-2.5 align-middle">
        <Link href={`/bonds/${b.id}`} aria-label={`Open ${b.id}`}>
          <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
      </td>
    </tr>
  );
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? ALL)}>
      <SelectTrigger className={cn("h-9 w-auto min-w-[7rem] gap-1.5", value !== ALL && "border-confirm/40")}>
        <span className={cn("truncate text-[0.8125rem]", value === ALL ? "text-muted-foreground" : "font-medium text-foreground")}>
          {value === ALL ? placeholder : value}
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {placeholder.toLowerCase()}s</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
