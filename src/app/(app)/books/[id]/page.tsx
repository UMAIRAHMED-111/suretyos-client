"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  Scale,
  Download,
  Upload,
  CircleCheck,
  TriangleAlert,
  Link2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { BrandLogo } from "@/components/app/brand-logo";
import { Button } from "@/components/ui/button";
import { getStatement, getStatementLines, type StatementLine } from "@/lib/books";
import { downloadCsv } from "@/lib/export-csv";

export default function StatementDetailPage() {
  const params = useParams();
  const slug = String(params.id);
  const s = getStatement(slug);
  const [lines, setLines] = React.useState<StatementLine[]>(() => getStatementLines(slug));
  const fileRef = React.useRef<HTMLInputElement>(null);
  const matchTarget = React.useRef<string | null>(null);

  if (!s) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader icon={Scale} title="Statement" crumbs={[{ label: "Books", href: "/books" }]} />
        <div className="flex flex-1 items-center justify-center p-6 text-[0.9375rem] text-muted-foreground">
          Statement not found.
        </div>
      </div>
    );
  }

  const unmatched = lines.filter((l) => l.status === "Unmatched").length;

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const id = matchTarget.current;
    setLines((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, status: "Matched", invoiceId: f.name.replace(/\.[^.]+$/, ""), note: undefined } : l,
      ),
    );
    toast.success("Invoice matched — line reconciled", { icon: <CircleCheck className="size-4 text-confirm" /> });
    matchTarget.current = null;
  };

  const summary = [
    { label: "Statement total", value: s.statementTotal, mono: true },
    { label: "Invoiced", value: s.invoicedTotal, mono: true },
    { label: "Variance", value: s.variance, mono: true, hot: s.varianceNum !== 0 },
    { label: "Unmatched lines", value: unmatched, hot: unmatched > 0 },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Scale}
        title={s.carrier}
        crumbs={[{ label: "Books", href: "/books" }]}
        info="The carrier's statement, line by line, matched against the invoices you raised. Match any unmatched line by uploading its invoice; cleanly matched lines post automatically."
      >
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 px-3"
          onClick={() =>
            downloadCsv(
              `${s.slug}-statement`,
              ["Line", "Bond", "Principal", "Premium", "Invoice", "Status"],
              lines.map((l) => [l.id, l.bondId, l.principal, l.premium, l.invoiceId ?? "", l.status]),
            )
          }
        >
          <Download className="size-4" />
          Export
        </Button>
      </PageHeader>

      <input ref={fileRef} type="file" accept=".pdf,.csv,.xlsx,.png,.jpg" className="hidden" onChange={onUpload} />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-7 sm:px-8">
          {/* Carrier + summary */}
          <div className="flex flex-wrap items-center gap-3">
            <BrandLogo domain={s.domain} name={s.carrier} size={44} />
            <div className="min-w-0 flex-1">
              <h1 className="text-[1.25rem] font-semibold text-foreground">{s.carrier}</h1>
              <p className="text-[0.875rem] text-muted-foreground">{s.period} statement · {s.matched}/{s.total} lines matched</p>
            </div>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-medium", s.status === "Exception" ? "bg-warning-subtle text-warning-ink" : "bg-confirm-subtle text-confirm")}>
              {s.status === "Exception" ? <TriangleAlert className="size-3.5" /> : <CircleCheck className="size-3.5" />}
              {s.status}
            </span>
          </div>

          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-border py-4">
            {summary.map((x) => (
              <div key={x.label} className="flex items-baseline gap-2">
                <dt className="text-[0.8125rem] text-muted-foreground">{x.label}</dt>
                <dd className={cn("text-[0.9375rem] font-semibold tabular-nums", x.hot ? "text-warning-ink" : "text-foreground", x.mono && "font-mono")}>
                  {x.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Lines */}
          <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  <th className="px-4 py-2.5 font-semibold">Bond / Principal</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Premium</th>
                  <th className="hidden px-3 py-2.5 font-semibold sm:table-cell">Invoice</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => {
                  const isUn = l.status === "Unmatched";
                  return (
                    <tr key={l.id} className={cn("border-b border-border/70 last:border-0", isUn && "bg-warning-subtle/30")}>
                      <td className="px-4 py-2.5 align-middle">
                        <div className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{l.bondId}</div>
                        <div className="text-[0.8125rem] text-foreground">{l.principal}</div>
                        {isUn && l.note && <div className="mt-0.5 text-[0.75rem] text-warning-ink">{l.note}</div>}
                      </td>
                      <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">{l.premium}</td>
                      <td className="hidden px-3 py-2.5 align-middle sm:table-cell">
                        {l.invoiceId ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[0.75rem] tabular-nums text-muted-foreground">
                            <Link2 className="size-3" />
                            {l.invoiceId}
                          </span>
                        ) : (
                          <span className="text-[0.8125rem] text-warning-ink">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 align-middle">
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", isUn ? "bg-warning-subtle text-warning-ink" : "bg-confirm-subtle text-confirm")}>
                          {isUn ? <TriangleAlert className="size-3" /> : <CircleCheck className="size-3" />}
                          {l.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right align-middle">
                        {isUn && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 px-2.5"
                            onClick={() => {
                              matchTarget.current = l.id;
                              fileRef.current?.click();
                            }}
                          >
                            <Upload className="size-3.5" />
                            Match invoice
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}
