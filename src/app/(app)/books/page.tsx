"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import {
  Scale,
  Download,
  CircleCheck,
  TriangleAlert,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Upload,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { BrandLogo } from "@/components/app/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { downloadCsv } from "@/lib/export-csv";
import {
  STATEMENTS,
  COMMISSIONS,
  BOOKS_SUMMARY,
  type CarrierStatement,
} from "@/lib/books";

export default function BooksPage() {
  const stats = [
    { label: "Premium booked (period)", value: BOOKS_SUMMARY.premiumBooked, mono: true },
    { label: "Commission earned (PTD)", value: BOOKS_SUMMARY.commissionEarned, mono: true },
    { label: "Statements reconciled", value: BOOKS_SUMMARY.statementsReconciled, mono: true },
    { label: "Exceptions", value: BOOKS_SUMMARY.exceptions, hot: BOOKS_SUMMARY.exceptions > 0 },
  ];

  const fileRef = React.useRef<HTMLInputElement>(null);
  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = e.target.files?.length ?? 0;
    if (!n) return;
    toast.success(
      `${n} statement${n > 1 ? "s" : ""} imported — reconciling against your invoices…`,
      { icon: <Upload className="size-4 text-confirm" /> },
    );
    e.target.value = "";
  };

  const exportCommissions = () =>
    downloadCsv(
      "suretyos-commission-ledger",
      ["Entry", "Bond", "Principal", "Bond type", "Premium", "Rate", "Commission", "Date", "Status"],
      COMMISSIONS.map((c) => [c.id, c.bondId, c.principal, c.bondTypeName, c.premium, c.rate, c.commission, c.date, c.status]),
    );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Scale}
        title="Books"
        info="The money desk. SuretyOS reconciles each carrier statement against what you invoiced and bound, tracks commission, and surfaces exceptions for you to clear. Your AMS stays the system of record."
      >
        <Button variant="outline" size="sm" className="gap-1.5 px-3" onClick={exportCommissions}>
          <Download className="size-4" />
          Export
        </Button>
      </PageHeader>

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

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-7 sm:px-8">
          {/* Carrier reconciliation */}
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-[0.9375rem] font-semibold text-foreground">Carrier statement reconciliation</h2>
                <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">February 2026 · bound vs. invoiced vs. carrier statement.</p>
              </div>
              <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls,.pdf" multiple className="hidden" onChange={onImport} />
              <Button size="sm" className="gap-1.5 px-3" onClick={() => fileRef.current?.click()}>
                <Upload className="size-4" />
                Import statement
              </Button>
            </div>
            <div className="mt-3 space-y-2.5">
              {STATEMENTS.map((s) => (
                <StatementRow key={s.carrier} s={s} />
              ))}
            </div>
          </section>

          {/* Commission ledger */}
          <section className="mt-9">
            <h2 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground">
              Commission ledger
              <span className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{COMMISSIONS.length}</span>
            </h2>
            <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    <th className="px-4 py-2.5 font-semibold">Principal</th>
                    <th className="hidden px-3 py-2.5 font-semibold md:table-cell">Bond</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Premium</th>
                    <th className="hidden px-3 py-2.5 text-right font-semibold sm:table-cell">Rate</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Commission</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {COMMISSIONS.map((c) => (
                    <tr key={c.id} className="border-b border-border/70 last:border-0">
                      <td className="px-4 py-2.5 align-middle">
                        <div className="text-[0.875rem] font-medium text-foreground">{c.principal}</div>
                        <div className="truncate text-[0.75rem] text-muted-foreground">{c.bondTypeName} · {c.date}</div>
                      </td>
                      <td className="hidden px-3 py-2.5 align-middle font-mono text-[0.75rem] tabular-nums text-muted-foreground md:table-cell">{c.bondId}</td>
                      <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] tabular-nums text-foreground">{c.premium}</td>
                      <td className="hidden px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] tabular-nums text-muted-foreground sm:table-cell">{c.rate}</td>
                      <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] font-semibold tabular-nums text-foreground">{c.commission}</td>
                      <td className="px-3 py-2.5 align-middle">
                        <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", c.status === "Posted" ? "bg-confirm-subtle text-confirm" : "bg-warning-subtle text-warning-ink")}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Reconciliation settings */}
          <ReconConfig />

          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}

function ReconConfig() {
  const [open, setOpen] = React.useState(false);
  const [autoPost, setAutoPost] = React.useState(true);
  const [autoImport, setAutoImport] = React.useState(true);
  return (
    <section className="mt-9 overflow-hidden rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent/30"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          <SlidersHorizontal className="size-[1.05rem]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[0.9375rem] font-semibold text-foreground">Reconciliation settings</span>
          <span className="block text-[0.8125rem] text-muted-foreground">How SuretyOS matches statements and posts commission.</span>
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-border p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-[0.75rem] font-medium text-muted-foreground">Auto-match tolerance</Label>
                  <Input defaultValue="$25" className="h-9 w-32 font-mono" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[0.75rem] font-medium text-muted-foreground">Default commission rate</Label>
                  <Input defaultValue="30%" className="h-9 w-32 font-mono" />
                </div>
              </div>
              <ConfigToggle label="Auto-post matched lines" desc="Post lines that reconcile cleanly within tolerance — no review needed." checked={autoPost} onChange={setAutoPost} />
              <ConfigToggle label="Auto-import carrier statements nightly" desc="Pull statements from connected carriers and rails each night." checked={autoImport} onChange={setAutoImport} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ConfigToggle({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="min-w-0 flex-1">
        <Label className="text-[0.875rem] font-medium text-foreground">{label}</Label>
        <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{desc}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={(v) => {
          onChange(v);
          toast.success(`${label} ${v ? "enabled" : "disabled"}`);
        }}
        aria-label={label}
      />
    </div>
  );
}

function StatementRow({ s }: { s: CarrierStatement }) {
  const isException = s.status === "Exception";
  return (
    <div className={cn("rounded-xl border bg-card p-4 shadow-[var(--shadow-card)]", isException ? "border-warning/30" : "border-border")}>
      <Link href={`/books/${s.slug}`} className="group flex flex-wrap items-center gap-3">
        <BrandLogo domain={s.domain} name={s.carrier} size={36} />
        <div className="min-w-0 flex-1">
          <div className="text-[0.9375rem] font-semibold text-foreground">{s.carrier}</div>
          <div className="text-[0.75rem] text-muted-foreground">
            {s.period} · <span className="font-mono tabular-nums">{s.matched}/{s.total}</span> lines matched
          </div>
        </div>
        <div className="hidden text-right sm:block">
          <div className="text-[0.625rem] font-medium uppercase tracking-[0.05em] text-muted-foreground">Statement</div>
          <div className="font-mono text-[0.8125rem] tabular-nums text-foreground">{s.statementTotal}</div>
        </div>
        <div className="hidden text-right md:block">
          <div className="text-[0.625rem] font-medium uppercase tracking-[0.05em] text-muted-foreground">Invoiced</div>
          <div className="font-mono text-[0.8125rem] tabular-nums text-foreground">{s.invoicedTotal}</div>
        </div>
        <div className="text-right">
          <div className="text-[0.625rem] font-medium uppercase tracking-[0.05em] text-muted-foreground">Variance</div>
          <div className={cn("font-mono text-[0.8125rem] font-semibold tabular-nums", isException ? "text-warning-ink" : "text-confirm")}>{s.variance}</div>
        </div>
        {isException ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-subtle px-2.5 py-1 text-[0.6875rem] font-medium text-warning-ink">
            <TriangleAlert className="size-3.5" /> Exception
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-confirm-subtle px-2.5 py-1 text-[0.6875rem] font-medium text-confirm">
            <CircleCheck className="size-3.5" /> Reconciled
          </span>
        )}
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </Link>
      {isException && s.exception && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-subtle/50 px-3.5 py-2.5">
          <p className="flex items-start gap-1.5 text-[0.875rem] text-warning-ink">
            <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
            {s.exception}
          </p>
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 gap-1.5 px-3"
            onClick={() => toast.success(`${s.carrier} statement reconciled — exception booked`, { icon: <CircleCheck className="size-4 text-confirm" /> })}
          >
            Resolve <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}
