"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  Settings as SettingsIcon,
  ShieldCheck,
  BadgeCheck,
  Building2,
  ChevronDown,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  KeyRound,
  IdCard,
  SlidersHorizontal,
  Send,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { InfoTip } from "@/components/app/info-tip";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

const CARRIERS = ["Liberty Mutual Surety", "Travelers", "CNA Surety", "Merchants Bonding", "RLI", "The Hartford"];
const ROLES = ["Licensed Producer", "CSR / Account Manager", "Auditor (read-only)"];

let uid = 0;
const nid = () => `id-${++uid}`;

export default function SettingsPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={SettingsIcon}
        title="Settings"
        info="Your agency identity, team and roles, the credentials each carrier holds for you, your producer licenses, and how much SuretyOS may handle before it stops for a licensed producer."
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8">
          <div className="space-y-3">
            <AgencyProfile />
            <TeamSection />
            <CarrierCredentials />
            <LicensesSection />
            <ThresholdsSection />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function Collapsible({
  icon: Icon,
  title,
  desc,
  defaultOpen = false,
  badge,
  children,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  defaultOpen?: boolean;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-accent/30"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          <Icon className="size-[1.05rem]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[0.9375rem] font-semibold text-foreground">{title}</span>
          <span className="block text-[0.8125rem] text-muted-foreground">{desc}</span>
        </span>
        {badge}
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
            <div className="border-t border-border p-4 sm:p-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Field({ label, defaultValue, placeholder, mono = false }: { label: string; defaultValue?: string; placeholder?: string; mono?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[0.75rem] font-medium text-muted-foreground">{label}</Label>
      <Input defaultValue={defaultValue} placeholder={placeholder} className={cn("h-9", mono && "font-mono")} />
    </div>
  );
}

function AddRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:border-confirm hover:text-confirm"
    >
      <Plus className="size-3.5" />
      {label}
    </button>
  );
}

function IconDelete({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-danger-subtle hover:text-danger-ink"
    >
      <Trash2 className="size-4" />
    </button>
  );
}

/* ---- Agency profile (logo + fields + custom fields) ---------------------- */

function AgencyProfile() {
  const [logo, setLogo] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [custom, setCustom] = React.useState<{ id: string; label: string; value: string }[]>([
    { id: nid(), label: "E&O carrier", value: "CNA — policy EOP-44821" },
    { id: nid(), label: "W-9 on file", value: "Yes · updated Jan 2026" },
  ]);

  const onLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result as string);
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  return (
    <Collapsible icon={Building2} title="Agency profile" desc="Identity used across bonds, invoices and the client portal." defaultOpen>
      {/* Logo */}
      <div className="flex items-center gap-4">
        <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-sunken">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="Agency logo" className="size-full object-contain" />
          ) : (
            <ImageIcon className="size-6 text-muted-foreground" />
          )}
        </span>
        <div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onLogo} />
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 px-3" onClick={() => fileRef.current?.click()}>
              <Upload className="size-4" />
              {logo ? "Replace logo" : "Upload logo"}
            </Button>
            {logo && (
              <Button variant="ghost" size="sm" onClick={() => setLogo(null)} className="text-muted-foreground">
                Remove
              </Button>
            )}
          </div>
          <p className="mt-1.5 text-[0.75rem] text-muted-foreground">PNG or SVG, square, at least 256px.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Agency name" defaultValue="Keystone Surety Partners" />
        <Field label="Doing business as (DBA)" defaultValue="Keystone Surety" />
        <Field label="National Producer Number" defaultValue="18840221" mono />
        <Field label="FEIN" defaultValue="86-1142207" mono />
        <Field label="Office address" defaultValue="2 N Central Ave, Phoenix, AZ 85004" />
        <Field label="Phone" defaultValue="(602) 555-0148" mono />
      </div>

      {/* Custom fields */}
      <div className="mt-5">
        <Label className="text-[0.75rem] font-semibold uppercase tracking-[0.05em] text-muted-foreground">Custom fields</Label>
        <div className="mt-2 space-y-2">
          {custom.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <Input defaultValue={c.label} placeholder="Label" className="h-9 w-56" />
              <Input defaultValue={c.value} placeholder="Value" className="h-9 flex-1" />
              <IconDelete label="Remove field" onClick={() => setCustom((p) => p.filter((x) => x.id !== c.id))} />
            </div>
          ))}
        </div>
        <div className="mt-2">
          <AddRow label="Add custom field" onClick={() => setCustom((p) => [...p, { id: nid(), label: "", value: "" }])} />
        </div>
      </div>
    </Collapsible>
  );
}

/* ---- Team ----------------------------------------------------------------- */

function TeamSection() {
  const [team, setTeam] = React.useState([
    { id: nid(), name: "Dana Okafor", role: ROLES[0], email: "dana@keystonesurety.com" },
    { id: nid(), name: "Marcus Reilly", role: ROLES[1], email: "marcus@keystonesurety.com" },
    { id: nid(), name: "Priya Nair", role: ROLES[2], email: "priya@keystonesurety.com" },
  ]);

  const update = (id: string, patch: Partial<(typeof team)[number]>) =>
    setTeam((p) => p.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  return (
    <Collapsible
      icon={ShieldCheck}
      title="Team & roles"
      desc="Only a Licensed Producer can bind — the regulatory boundary."
      badge={<span className="mr-1 hidden font-mono text-[0.75rem] tabular-nums text-muted-foreground sm:inline">{team.length}</span>}
    >
      <div className="space-y-2.5">
        {team.map((m) => (
          <div key={m.id} className="flex items-center gap-2 rounded-lg border border-border p-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-[0.6875rem] font-semibold text-primary-foreground">
              {m.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?"}
            </span>
            <Input defaultValue={m.name} placeholder="Full name" className="h-9 w-40 shrink-0" onChange={(e) => update(m.id, { name: e.target.value })} />
            <Input defaultValue={m.email} placeholder="email@agency.com" className="h-9 min-w-0 flex-1" />
            <Select value={m.role} onValueChange={(v) => v && update(m.id, { role: v })}>
              <SelectTrigger className="h-9 w-auto min-w-[11rem] shrink-0">
                <span className="truncate text-[0.8125rem]">{m.role}</span>
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              onClick={() => toast.success(`Invite resent to ${m.email || "member"}`)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Send className="size-3.5" />
              <span className="hidden lg:inline">Resend invite</span>
            </button>
            <IconDelete label="Remove member" onClick={() => setTeam((p) => p.filter((x) => x.id !== m.id))} />
          </div>
        ))}
      </div>
      <div className="mt-3">
        <AddRow
          label="Add team member"
          onClick={() => {
            setTeam((p) => [...p, { id: nid(), name: "", role: ROLES[1], email: "" }]);
            toast.success("Team member added — invite will be emailed.");
          }}
        />
      </div>
    </Collapsible>
  );
}

/* ---- Carrier credentials (per-carrier agency info) ------------------------ */

function CarrierCredentials() {
  const [carriers, setCarriers] = React.useState(
    CARRIERS.slice(0, 4).map((name) => ({ id: nid(), name })),
  );
  const remaining = CARRIERS.filter((c) => !carriers.some((x) => x.name === c));

  return (
    <Collapsible
      icon={KeyRound}
      title="Carrier credentials"
      desc="Each carrier holds different agency info — producer codes, appointments, sub-codes."
      badge={<span className="mr-1 hidden font-mono text-[0.75rem] tabular-nums text-muted-foreground sm:inline">{carriers.length}</span>}
    >
      <div className="space-y-2.5">
        {carriers.map((c) => (
          <CarrierRow key={c.id} name={c.name} onRemove={() => setCarriers((p) => p.filter((x) => x.id !== c.id))} />
        ))}
      </div>
      {remaining.length > 0 && (
        <div className="mt-3">
          <AddRow
            label={`Add carrier (${remaining[0]})`}
            onClick={() => setCarriers((p) => [...p, { id: nid(), name: remaining[0] }])}
          />
        </div>
      )}
    </Collapsible>
  );
}

function CarrierRow({ name, onRemove }: { name: string; onRemove: () => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="rounded-lg border border-border">
      <div className="flex items-center gap-2.5 p-2.5">
        <button type="button" onClick={() => setOpen((v) => !v)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
          <span className="truncate text-[0.875rem] font-medium text-foreground">{name}</span>
        </button>
        <InfoTip>
          The agency details this carrier holds for you — your producer and sub-producer
          codes, appointment number, the NPN on file, and your single/aggregate capacity.
          SuretyOS uses these when it assembles and submits a package to this market.
        </InfoTip>
        <span className="hidden items-center gap-1 rounded-full bg-confirm-subtle px-2 py-0.5 text-[0.625rem] font-medium text-confirm sm:inline-flex">
          <BadgeCheck className="size-3" /> Appointed
        </span>
        <IconDelete label="Remove carrier" onClick={onRemove} />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="grid gap-3 border-t border-border p-3 sm:grid-cols-2">
              <Field label="Producer code" placeholder="e.g. AZ-44821" mono />
              <Field label="Sub-producer code" placeholder="Optional" mono />
              <Field label="Appointment #" placeholder="e.g. 7741920" mono />
              <Field label="NPN on file" defaultValue="18840221" mono />
              <Field label="Single limit" placeholder="$5,000,000" mono />
              <Field label="Aggregate limit" placeholder="$12,000,000" mono />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---- Licenses ------------------------------------------------------------- */

function LicensesSection() {
  const [licenses, setLicenses] = React.useState([
    { id: nid(), state: "Arizona", number: "P&C #4471902", expiry: "2027-03-31" },
    { id: nid(), state: "Nevada", number: "P&C #998120", expiry: "2026-11-30" },
  ]);
  return (
    <Collapsible icon={IdCard} title="Producer licenses" desc="State licenses on file for binding authority." badge={<span className="mr-1 hidden font-mono text-[0.75rem] tabular-nums text-muted-foreground sm:inline">{licenses.length}</span>}>
      <div className="space-y-2">
        {licenses.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-2.5">
            <Input defaultValue={l.state} placeholder="State" className="h-9 w-40" />
            <Input defaultValue={l.number} placeholder="License #" className="h-9 min-w-[10rem] flex-1 font-mono" />
            <div className="flex items-center gap-1.5">
              <span className="text-[0.75rem] text-muted-foreground">Expires</span>
              <Input type="date" defaultValue={l.expiry} className="h-9 w-40" />
            </div>
            <IconDelete label="Remove license" onClick={() => setLicenses((p) => p.filter((x) => x.id !== l.id))} />
          </div>
        ))}
      </div>
      <div className="mt-3">
        <AddRow label="Add license" onClick={() => setLicenses((p) => [...p, { id: nid(), state: "", number: "", expiry: "" }])} />
      </div>
    </Collapsible>
  );
}

/* ---- Confirm thresholds --------------------------------------------------- */

const THRESHOLDS = [
  { id: "court", label: "Auto-issue court & notary bonds", desc: "Instant-issue clean court / notary bonds under the threshold — no confirm.", on: true, amount: "$25,000" },
  { id: "contract", label: "Require producer confirm on all contract bonds", desc: "Contract surety always stops for a licensed producer.", on: true },
  { id: "client", label: "Auto-send executed bond + invoice", desc: "Email the client the moment a bond is issued.", on: true },
  { id: "ams", label: "Auto-sync issued bonds to Applied Epic", desc: "Push every issuance to the AMS as a policy line.", on: true },
  { id: "renew", label: "Auto-draft renewals 60 days out", desc: "Prepare continuation certificates ahead of each anniversary.", on: true },
];

function ThresholdsSection() {
  const [t, setT] = React.useState(() => Object.fromEntries(THRESHOLDS.map((x) => [x.id, x.on])));
  return (
    <Collapsible icon={SlidersHorizontal} title="Confirm thresholds" desc="What SuretyOS may auto-complete versus what stops for a human." defaultOpen={false}>
      <div className="space-y-3.5">
        {THRESHOLDS.map((x) => (
          <div key={x.id} className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <Label className="text-[0.875rem] font-medium text-foreground">{x.label}</Label>
              <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{x.desc}</p>
              {x.amount && t[x.id] && (
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[0.75rem] text-muted-foreground">Threshold</span>
                  <Input defaultValue={x.amount} className="h-8 w-28 font-mono text-[0.8125rem]" />
                </div>
              )}
            </div>
            <Switch
              checked={t[x.id]}
              onCheckedChange={(v) => {
                setT((s) => ({ ...s, [x.id]: v }));
                toast.success(`${x.label} ${v ? "enabled" : "disabled"}`);
              }}
              aria-label={x.label}
            />
          </div>
        ))}
      </div>
    </Collapsible>
  );
}
