"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BookOpenText,
  FileText,
  FileType2,
  ArrowRight,
  Building2,
  Landmark,
  ShieldCheck,
  SquareKanban,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getBond, type BondStatus } from "@/lib/bonds";
import { findSubmissionForBond } from "@/lib/submissions";

const STATUS_CHIP: Record<BondStatus, string> = {
  Active: "bg-confirm-subtle text-confirm",
  Renewing: "bg-warning-subtle text-warning-ink",
  Expired: "bg-secondary text-muted-foreground",
  Cancelled: "bg-secondary text-muted-foreground",
};

const RATE: Record<string, number> = {
  "Court · Fiduciary": 0.005,
  Contract: 0.014,
  "License & Permit": 0.012,
  Notary: 0.01,
  Fidelity: 0.008,
};
const OBLIGEE: Record<string, string> = {
  "Court · Fiduciary": "Maricopa County Superior Court",
  Contract: "Mesa Unified School District",
  "License & Permit": "AZ Registrar of Contractors",
  Notary: "AZ Secretary of State",
  Fidelity: "Self-insured program",
};
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function BondDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const b = getBond(id);

  if (!b) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader icon={BookOpenText} title="Bond" crumbs={[{ label: "Bond Ledger", href: "/bonds" }]} />
        <div className="flex flex-1 items-center justify-center p-6 text-[0.9375rem] text-muted-foreground">
          Bond not found.
        </div>
      </div>
    );
  }

  const premium = usd.format(Math.round(b.penalSumNum * (RATE[b.bondClass] ?? 0.01)));
  const issued = b.status !== "Cancelled";
  const sub = findSubmissionForBond(b.principal, b.bondTypeName, b.bondClass);

  const summary = [
    { label: "Penal sum", value: b.penalSum, mono: true },
    { label: "Premium", value: premium, mono: true },
    { label: "Carrier", value: b.carrier },
    { label: "Effective", value: b.effective },
    { label: "Expiry", value: b.expiry, hot: b.status === "Renewing" },
  ];

  const documents = [
    { name: `${b.bondTypeName} form`, kind: "Bond form", format: ".docx" as const, status: issued ? "Signed" : "Void" },
    { name: "Carrier Power of Attorney", kind: "POA", format: ".pdf" as const, status: issued ? "Signed" : "Void" },
    { name: "Premium invoice", kind: "Invoice", format: ".docx" as const, status: issued ? "Sent" : "—" },
    ...(b.status === "Renewing" ? [{ name: "Continuation certificate", kind: "Continuation", format: ".docx" as const, status: "Drafted" }] : []),
  ];

  const activity = [
    { time: b.effective, actor: "Drafting desk", action: "Generated bond + POA" },
    { time: b.effective, actor: "Dana Okafor", action: "Signed & issued the bond" },
    { time: b.effective, actor: "Books desk", action: "Pushed to Applied Epic · recorded commission" },
    ...(b.status === "Renewing"
      ? [{ time: `in ${b.expiresInDays}d`, actor: "Renewals desk", action: "Drafted continuation certificate" }]
      : []),
    ...(b.status === "Expired" ? [{ time: b.expiry, actor: "SuretyOS", action: "Bond term ended — marked expired" }] : []),
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={BookOpenText}
        title={b.id}
        crumbs={[{ label: "Bond Ledger", href: "/bonds" }]}
        info="A single bond's record — the parties, the executed documents, and its lifecycle from issuance through renewal."
      >
        <span className={cn("hidden rounded-full px-2.5 py-1 text-[0.6875rem] font-medium sm:inline", STATUS_CHIP[b.status])}>
          {b.status}
        </span>
        {sub && (
          <Link
            href={`/submissions/${sub.id}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 px-3")}
          >
            <SquareKanban className="size-4" />
            Review submission
          </Link>
        )}
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-7 sm:px-8">
          <div>
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">{b.bondClass}</p>
            <h1 className="text-[1.25rem] font-semibold text-foreground">{b.bondTypeName}</h1>
            <p className="text-[0.875rem] text-muted-foreground">{b.principal}</p>
          </div>

          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-border py-4">
            {summary.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2">
                <dt className="text-[0.8125rem] text-muted-foreground">{s.label}</dt>
                <dd className={cn("text-[0.9375rem] font-semibold text-foreground", s.mono && "font-mono tabular-nums", s.hot && "text-warning-ink")}>
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Parties */}
          <section className="mt-6">
            <h2 className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Parties</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Party icon={Building2} label="Principal" value={b.principal} href={`/principals/${slugify(b.principal)}`} />
              <Party icon={Landmark} label="Obligee" value={OBLIGEE[b.bondClass] ?? "—"} />
              <Party icon={ShieldCheck} label="Surety" value={b.carrier} />
            </div>
          </section>

          {/* Originating submission */}
          {sub && (
            <section className="mt-4">
              <Link
                href={`/submissions/${sub.id}`}
                className="group flex items-center gap-3.5 rounded-xl border border-border bg-card p-3.5 transition-colors hover:border-confirm/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-info-subtle text-info-ink">
                  <SquareKanban className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[0.875rem] font-semibold text-foreground">Review the originating submission</div>
                  <div className="truncate text-[0.8125rem] text-muted-foreground">
                    <span className="font-mono">{sub.id}</span> · {sub.stage} · full intake, documents &amp; client comms
                  </div>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </section>
          )}

          {/* Documents */}
          <section className="mt-6">
            <h2 className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Documents</h2>
            <div className="space-y-2">
              {documents.map((d) => {
                const isPdf = d.format === ".pdf";
                return (
                  <div key={d.name} className="flex items-center gap-3.5 rounded-xl border border-border bg-card p-3.5 shadow-[var(--shadow-card)]">
                    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", isPdf ? "bg-danger-subtle text-danger-ink" : "bg-info-subtle text-info-ink")}>
                      {isPdf ? <FileType2 className="size-5" /> : <FileText className="size-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[0.9375rem] font-semibold text-foreground">{d.name}</div>
                      <div className="text-[0.8125rem] text-muted-foreground"><span className="font-mono uppercase">{d.format}</span> · {d.kind}</div>
                    </div>
                    <span className="shrink-0 rounded-full bg-confirm-subtle px-2.5 py-1 text-[0.6875rem] font-medium text-confirm">{d.status}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Lifecycle */}
          <section className="mt-6">
            <h2 className="mb-3 text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Lifecycle</h2>
            <ol className="relative space-y-4 pl-5">
              <span className="absolute left-[5px] top-1.5 bottom-1.5 w-px bg-border" aria-hidden />
              {activity.map((a, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-5 top-1 size-2 rounded-full bg-confirm ring-2 ring-background" aria-hidden />
                  <div className="flex items-baseline gap-2">
                    <span className="text-[0.875rem] font-medium text-foreground">{a.actor}</span>
                    <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">{a.time}</span>
                  </div>
                  <p className="text-[0.875rem] text-muted-foreground">{a.action}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}

function Party({ icon: Icon, label, value, href }: { icon: typeof Building2; label: string; value: string; href?: string }) {
  const inner = (
    <div className={cn("flex items-center gap-2.5 rounded-xl border border-border bg-card p-3.5", href && "transition-colors hover:border-confirm/40")}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <div className="text-[0.6875rem] font-medium uppercase tracking-[0.05em] text-muted-foreground">{label}</div>
        <div className="truncate text-[0.875rem] font-medium text-foreground">{value}</div>
      </div>
      {href && <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" />}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
