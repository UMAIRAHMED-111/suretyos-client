"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ShieldCheck,
  Check,
  X,
  Pencil,
  ClipboardList,
  Scale,
  BadgeCheck,
  Mail,
  Phone,
  User,
  Landmark,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { BrandLogo } from "@/components/app/brand-logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  CARRIER_CLASSES,
  CARRIER_RAILS,
  getCarrier,
  getCarrierStats,
  type Carrier,
  type CarrierStatus,
} from "@/lib/carriers";
import { useCarrier, saveCarrierConfig } from "@/lib/carrier-store";

const STATUS_CHIP: Record<CarrierStatus, string> = {
  Active: "bg-confirm-subtle text-confirm",
  Reconnect: "bg-warning-subtle text-warning-ink",
  Onboarding: "bg-info-subtle text-info-ink",
};
const STATUSES: CarrierStatus[] = ["Active", "Reconnect", "Onboarding"];

export default function CarrierDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const carrier = useCarrier(id);
  const hasStatements = !!getCarrier(id);

  // Operational automation toggles (local to the session — the demo's "settings").
  const [autoSubmit, setAutoSubmit] = React.useState(true);
  const [autoReconcile, setAutoReconcile] = React.useState(true);

  if (!carrier) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader icon={ShieldCheck} title="Carrier" crumbs={[{ label: "Carriers", href: "/carriers" }]} />
        <div className="flex flex-1 items-center justify-center p-6 text-[0.9375rem] text-muted-foreground">
          Carrier not found.
        </div>
      </div>
    );
  }

  const stats = getCarrierStats(carrier.name);
  const summary = [
    { label: "Single limit", value: carrier.singleLimit, mono: true },
    { label: "Aggregate", value: carrier.aggregateLimit, mono: true },
    { label: "Commission", value: `${carrier.commissionRate}%`, mono: true },
    { label: "Bonds in force", value: stats.bondsInForce },
    { label: "Exposure", value: stats.exposure, mono: true },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={ShieldCheck}
        title={carrier.name}
        crumbs={[{ label: "Carriers", href: "/carriers" }]}
        info="One carrier on your panel — its appetite, capacity, commission and submission rail, plus how SuretyOS routes and reconciles its bonds."
      >
        <Link
          href={`/sops/carrier/${carrier.id}`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 px-3")}
        >
          <ClipboardList className="size-4" />
          Carrier SOP
        </Link>
        {hasStatements && (
          <Link
            href={`/books/${carrier.id}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 px-3")}
          >
            <Scale className="size-4" />
            Statements
          </Link>
        )}
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-7 sm:px-8">
          {/* Identity */}
          <div className="flex flex-wrap items-center gap-3.5">
            <BrandLogo domain={carrier.domain} name={carrier.name} size={48} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[1.25rem] font-semibold text-foreground">{carrier.name}</h1>
                <span className={cn("rounded-full px-2.5 py-0.5 text-[0.6875rem] font-medium", STATUS_CHIP[carrier.status])}>{carrier.status}</span>
              </div>
              <p className="flex flex-wrap items-center gap-x-2 text-[0.875rem] text-muted-foreground">
                <span>{carrier.amBest}</span>
                <span aria-hidden>·</span>
                <span className="font-mono">NAIC {carrier.naic}</span>
                {carrier.treasuryListed && (
                  <span className="inline-flex items-center gap-1 text-confirm">
                    <BadgeCheck className="size-3.5" /> Treasury-listed
                  </span>
                )}
              </p>
            </div>
          </div>

          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-border py-4">
            {summary.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2">
                <dt className="text-[0.8125rem] text-muted-foreground">{s.label}</dt>
                <dd className={cn("text-[0.9375rem] font-semibold text-foreground", s.mono && "font-mono tabular-nums")}>{s.value}</dd>
              </div>
            ))}
          </dl>

          {/* Configuration (editable) */}
          <ConfigCard carrier={carrier} />

          {/* Automation + contact */}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Automation</h2>
              <div className="mt-3 space-y-3">
                <ToggleRow
                  label="Auto-submit eligible bonds"
                  hint={`In-appetite requests under ${carrier.singleLimit} route here without a manual pick.`}
                  checked={autoSubmit}
                  onChange={setAutoSubmit}
                />
                <ToggleRow
                  label="Reconcile statements nightly"
                  hint="Match this carrier's statement lines to invoices each night."
                  checked={autoReconcile}
                  onChange={setAutoReconcile}
                />
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Underwriting contact</h2>
              <ul className="mt-3 space-y-2.5 text-[0.875rem]">
                <li className="flex items-center gap-2.5">
                  <User className="size-4 shrink-0 text-muted-foreground" />
                  <span className="text-foreground">{carrier.underwriter}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate text-foreground">{carrier.underwriterEmail}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="size-4 shrink-0 text-muted-foreground" />
                  <span className="font-mono text-foreground">{carrier.phone}</span>
                </li>
              </ul>
            </section>
          </div>

          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}

function ConfigCard({ carrier }: { carrier: Carrier }) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(carrier);

  React.useEffect(() => {
    if (!editing) setDraft(carrier);
  }, [carrier, editing]);

  const set = <K extends keyof Carrier>(k: K, v: Carrier[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const toggleAppetite = (c: string) =>
    setDraft((d) => ({
      ...d,
      appetite: d.appetite.includes(c) ? d.appetite.filter((x) => x !== c) : [...d.appetite, c],
    }));

  const save = () => {
    saveCarrierConfig(carrier.id, {
      status: draft.status,
      singleLimit: draft.singleLimit,
      aggregateLimit: draft.aggregateLimit,
      commissionRate: Number(draft.commissionRate) || 0,
      rail: draft.rail,
      appetite: draft.appetite,
      states: draft.states,
      instantIssue: draft.instantIssue,
    });
    setEditing(false);
    toast.success("Carrier configuration saved", { icon: <Check className="size-4 text-confirm" /> });
  };

  return (
    <section className="mt-6 rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="flex items-center gap-2 text-[0.875rem] font-semibold text-foreground">
          <Landmark className="size-4 text-muted-foreground" />
          Configuration
        </h2>
        {editing ? (
          <div className="flex gap-1.5">
            <Button size="sm" onClick={save} className="gap-1.5 px-3">
              <Check className="size-4" /> Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)} className="gap-1.5">
              <X className="size-4" /> Cancel
            </Button>
          </div>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)} className="gap-1.5 px-3">
            <Pencil className="size-3.5" /> Edit
          </Button>
        )}
      </div>

      {editing ? (
        <div className="grid gap-3.5 p-4 sm:grid-cols-2">
          <Field label="Status">
            <Select value={draft.status} onValueChange={(v) => v && set("status", v as CarrierStatus)}>
              <SelectTrigger className="h-9 w-full">
                <span className="text-[0.8125rem] font-medium text-foreground">{draft.status}</span>
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Submission rail">
            <Select value={draft.rail} onValueChange={(v) => v && set("rail", v)}>
              <SelectTrigger className="h-9 w-full">
                <span className="truncate text-[0.8125rem] font-medium text-foreground">{draft.rail}</span>
              </SelectTrigger>
              <SelectContent>
                {CARRIER_RAILS.map((r) => (<SelectItem key={r} value={r}>{r}</SelectItem>))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Single limit">
            <Input value={draft.singleLimit} onChange={(e) => set("singleLimit", e.target.value)} />
          </Field>
          <Field label="Aggregate limit">
            <Input value={draft.aggregateLimit} onChange={(e) => set("aggregateLimit", e.target.value)} />
          </Field>
          <Field label="Commission %">
            <Input value={String(draft.commissionRate)} onChange={(e) => set("commissionRate", Number(e.target.value) as Carrier["commissionRate"])} inputMode="decimal" />
          </Field>
          <Field label="Licensed states">
            <Input value={draft.states} onChange={(e) => set("states", e.target.value)} />
          </Field>
          <Field label="Instant-issue rule">
            <Input value={draft.instantIssue ?? ""} onChange={(e) => set("instantIssue", e.target.value || undefined)} placeholder="e.g. Instant issue under $50,000" />
          </Field>
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-[0.8125rem]">Appetite</Label>
            <div className="flex flex-wrap gap-1.5">
              {CARRIER_CLASSES.map((c) => {
                const on = draft.appetite.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleAppetite(c)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.75rem] font-medium transition-colors",
                      on ? "border-confirm/50 bg-confirm-subtle text-confirm" : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {on && <Check className="size-3" />}
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <dl className="grid gap-x-8 gap-y-4 p-4 sm:grid-cols-2">
          <Row label="Appetite">
            <div className="flex flex-wrap gap-1.5">
              {carrier.appetite.map((a) => (
                <span key={a} className="rounded-full bg-secondary px-2 py-0.5 text-[0.75rem] font-medium text-secondary-foreground">{a}</span>
              ))}
            </div>
          </Row>
          <Row label="Submission rail"><span className="text-[0.875rem] text-foreground">{carrier.rail}</span></Row>
          <Row label="Capacity">
            <span className="font-mono text-[0.875rem] text-foreground">{carrier.singleLimit} single · {carrier.aggregateLimit} aggregate</span>
          </Row>
          <Row label="Commission"><span className="font-mono text-[0.875rem] text-foreground">{carrier.commissionRate}% of premium</span></Row>
          <Row label="Licensed states"><span className="text-[0.875rem] text-foreground">{carrier.states}</span></Row>
          <Row label="Instant issue">
            <span className="text-[0.875rem] text-foreground">{carrier.instantIssue ?? "Referral required on all bonds"}</span>
          </Row>
        </dl>
      )}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.05em] text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[0.8125rem]">{label}</Label>
      {children}
    </div>
  );
}

function ToggleRow({
  label, hint, checked, onChange,
}: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[0.875rem] font-medium text-foreground">{label}</div>
        <p className="text-[0.75rem] leading-snug text-muted-foreground">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} className="mt-0.5 shrink-0" />
    </div>
  );
}
