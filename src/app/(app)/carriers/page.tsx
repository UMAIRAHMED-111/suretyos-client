"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ShieldCheck,
  Plus,
  ChevronRight,
  Download,
  Check,
  Landmark,
  BadgeCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { BrandLogo } from "@/components/app/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { downloadCsv } from "@/lib/export-csv";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  CARRIER_CLASSES,
  CARRIER_RAILS,
  getCarrierStats,
  type Carrier,
  type CarrierStatus,
} from "@/lib/carriers";
import { useCarriers, addCarrier, slugifyCarrier } from "@/lib/carrier-store";

const STATUS_CHIP: Record<CarrierStatus, string> = {
  Active: "bg-confirm-subtle text-confirm",
  Reconnect: "bg-warning-subtle text-warning-ink",
  Onboarding: "bg-info-subtle text-info-ink",
};

export default function CarriersPage() {
  const carriers = useCarriers();

  const active = carriers.filter((c) => c.status === "Active").length;
  const tlisted = carriers.filter((c) => c.treasuryListed).length;

  const stats = [
    { label: "Carriers on panel", value: carriers.length },
    { label: "Active", value: active },
    { label: "Treasury-listed", value: tlisted },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={ShieldCheck}
        title="Carriers"
        info="Your surety panel — the markets you place on. Each carrier carries its own appetite, capacity limits, commission, submission rail and underwriting contact. Add a market and configure how SuretyOS works it."
      >
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 px-3"
          onClick={() =>
            downloadCsv(
              "suretyos-carriers",
              ["Carrier", "Status", "AM Best", "NAIC", "Single limit", "Aggregate", "Commission", "Rail", "Appetite"],
              carriers.map((c) => [
                c.name, c.status, c.amBest, c.naic, c.singleLimit, c.aggregateLimit, `${c.commissionRate}%`, c.rail, c.appetite.join(" / "),
              ]),
            )
          }
        >
          <Download className="size-4" />
          Export
        </Button>
        <AddCarrierDialog />
      </PageHeader>

      {/* Stats */}
      <div className="flex flex-wrap gap-x-8 gap-y-2 border-b border-border px-5 py-3 sm:px-6">
        {stats.map((s) => (
          <div key={s.label} className="flex items-baseline gap-2">
            <span className="text-[0.8125rem] text-muted-foreground">{s.label}</span>
            <span className="font-mono text-[0.9375rem] font-semibold tabular-nums text-foreground">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-5 py-6 sm:px-8">
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {carriers.map((c, i) => (
              <CarrierRow key={c.id} carrier={c} last={i === carriers.length - 1} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CarrierRow({ carrier: c, last }: { carrier: Carrier; last: boolean }) {
  const stats = getCarrierStats(c.name);
  return (
    <Link
      href={`/carriers/${c.id}`}
      className={cn(
        "group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent/40 sm:px-5",
        !last && "border-b border-border",
      )}
    >
      <BrandLogo domain={c.domain} name={c.name} size={40} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="truncate text-[0.9375rem] font-semibold text-foreground">{c.name}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", STATUS_CHIP[c.status])}>{c.status}</span>
          {c.treasuryListed && (
            <span className="hidden items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[0.6875rem] font-medium text-muted-foreground sm:inline-flex">
              <BadgeCheck className="size-3" />
              T-listed
            </span>
          )}
        </div>
        <p className="mt-0.5 truncate text-[0.8125rem] text-muted-foreground">
          {c.amBest} · {c.appetite.join(" · ")}
        </p>
      </div>

      <div className="hidden shrink-0 text-right md:block">
        <div className="font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">
          {c.singleLimit} <span className="text-muted-foreground">/ {c.aggregateLimit}</span>
        </div>
        <div className="text-[0.75rem] text-muted-foreground">single / aggregate</div>
      </div>

      <div className="hidden shrink-0 text-right sm:block">
        <div className="font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">{stats.bondsInForce}</div>
        <div className="text-[0.75rem] text-muted-foreground">in force</div>
      </div>

      <span className="hidden shrink-0 font-mono text-[0.8125rem] tabular-nums text-muted-foreground lg:block">
        {c.commissionRate}%
      </span>

      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

const AM_BEST = ["A++ (Superior)", "A+ (Superior)", "A (Excellent)", "A- (Excellent)", "B++ (Good)"];

function AddCarrierDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [domain, setDomain] = React.useState("");
  const [naic, setNaic] = React.useState("");
  const [amBest, setAmBest] = React.useState(AM_BEST[2]);
  const [single, setSingle] = React.useState("$1M");
  const [aggregate, setAggregate] = React.useState("$3M");
  const [commission, setCommission] = React.useState("30");
  const [rail, setRail] = React.useState(CARRIER_RAILS[0]);
  const [appetite, setAppetite] = React.useState<string[]>([]);
  const [underwriter, setUnderwriter] = React.useState("");

  const reset = () => {
    setName(""); setDomain(""); setNaic(""); setAmBest(AM_BEST[2]);
    setSingle("$1M"); setAggregate("$3M"); setCommission("30");
    setRail(CARRIER_RAILS[0]); setAppetite([]); setUnderwriter("");
  };

  const toggleAppetite = (c: string) =>
    setAppetite((a) => (a.includes(c) ? a.filter((x) => x !== c) : [...a, c]));

  const canSave = name.trim().length > 1;

  const save = () => {
    const id = slugifyCarrier(name);
    const dom = domain.trim() || `${name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`;
    const carrier: Carrier = {
      id,
      name: name.trim(),
      domain: dom,
      status: "Onboarding",
      naic: naic.trim() || "—",
      amBest,
      treasuryListed: amBest.startsWith("A"),
      singleLimit: single.trim() || "$1M",
      aggregateLimit: aggregate.trim() || "$3M",
      commissionRate: Number(commission) || 30,
      rail,
      appetite: appetite.length ? appetite : ["Contract"],
      states: "All 50 states",
      underwriter: underwriter.trim() || "Unassigned",
      underwriterEmail: underwriter.trim()
        ? `${underwriter.trim().toLowerCase().replace(/[^a-z]+/g, ".")}@${dom}`
        : `underwriting@${dom}`,
      phone: "(000) 000-0000",
      since: 2026,
    };
    addCarrier(carrier);
    toast.success(`${carrier.name} added to the panel`, { icon: <Check className="size-4 text-confirm" /> });
    setOpen(false);
    reset();
    router.push(`/carriers/${id}`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" className="gap-1.5 px-3" />}>
        <Plus className="size-4" />
        Add carrier
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Landmark className="size-4 text-confirm" />
            Add a carrier
          </DialogTitle>
          <DialogDescription>
            Put a new surety market on your panel. You can fine-tune its full configuration after it&apos;s added.
          </DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[60vh] gap-3.5 overflow-y-auto pr-0.5">
          <Field label="Carrier name">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Zurich Surety" autoFocus />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Website domain">
              <Input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="zurich.com" />
            </Field>
            <Field label="NAIC #">
              <Input value={naic} onChange={(e) => setNaic(e.target.value)} placeholder="00000" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="AM Best rating">
              <SelectField value={amBest} onChange={setAmBest} options={AM_BEST} />
            </Field>
            <Field label="Commission %">
              <Input value={commission} onChange={(e) => setCommission(e.target.value)} inputMode="decimal" placeholder="30" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Single limit">
              <Input value={single} onChange={(e) => setSingle(e.target.value)} placeholder="$1M" />
            </Field>
            <Field label="Aggregate limit">
              <Input value={aggregate} onChange={(e) => setAggregate(e.target.value)} placeholder="$3M" />
            </Field>
          </div>
          <Field label="Submission rail">
            <SelectField value={rail} onChange={setRail} options={CARRIER_RAILS} />
          </Field>
          <Field label="Appetite">
            <div className="flex flex-wrap gap-1.5">
              {CARRIER_CLASSES.map((c) => {
                const on = appetite.includes(c);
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
          </Field>
          <Field label="Underwriting contact">
            <Input value={underwriter} onChange={(e) => setUnderwriter(e.target.value)} placeholder="Name (optional)" />
          </Field>
        </div>

        <DialogFooter showCloseButton>
          <Button onClick={save} disabled={!canSave} className="gap-1.5">
            <Plus className="size-4" />
            Add carrier
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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

function SelectField({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className="h-9 w-full">
        <span className="truncate text-[0.8125rem] font-medium text-foreground">{value}</span>
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
