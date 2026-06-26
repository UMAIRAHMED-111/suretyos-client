"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  Users,
  Building2,
  User,
  Mail,
  Phone,
  ShieldCheck,
  TriangleAlert,
  FileSignature,
  Download,
  Scale,
  HeartHandshake,
  Plus,
  Trash2,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  getPrincipal,
  isMultiIndividual,
  type Gai,
  type PrincipalRow,
  type PrincipalType,
} from "@/lib/principals";
import { seedMembers, type PrincipalMember } from "@/lib/principal-members";
import {
  usePrincipalMembers,
  addPrincipalMember,
  removePrincipalMember,
} from "@/lib/principal-member-store";
import { BONDS, type BondStatus } from "@/lib/bonds";
import { downloadCsv } from "@/lib/export-csv";

const STATUS_CHIP: Record<BondStatus, string> = {
  Active: "bg-confirm-subtle text-confirm",
  Renewing: "bg-warning-subtle text-warning-ink",
  Expired: "bg-secondary text-muted-foreground",
  Cancelled: "bg-secondary text-muted-foreground",
};

const TYPE_ICON: Record<PrincipalType, LucideIcon> = {
  Individual: User,
  Company: Building2,
  "Multi-individual law firm": Scale,
  "Professional guardian": HeartHandshake,
  "Multi-individual professional guardian": Users,
};

const GAI_META: Record<Gai, { chip: string; icon: typeof ShieldCheck; note: string }> = {
  "On file": { chip: "bg-confirm-subtle text-confirm", icon: ShieldCheck, note: "A signed General Agreement of Indemnity is on file and current." },
  Expiring: { chip: "bg-warning-subtle text-warning-ink", icon: TriangleAlert, note: "The GAI expires soon — SuretyOS has queued a refresh request." },
  "Not required": { chip: "bg-secondary text-muted-foreground", icon: FileSignature, note: "No GAI required for this principal's bond classes at current limits." },
};

function emailFor(name: string) {
  return `ap@${name.toLowerCase().replace(/[^a-z]+/g, "")}.com`;
}

export default function PrincipalDetailPage() {
  const params = useParams();
  const slug = String(params.id);
  const p = getPrincipal(slug);

  if (!p) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader icon={Users} title="Principal" crumbs={[{ label: "Principals", href: "/principals" }]} />
        <div className="flex flex-1 items-center justify-center p-6 text-[0.9375rem] text-muted-foreground">
          Principal not found.
        </div>
      </div>
    );
  }

  const bonds = BONDS.filter((b) => b.principal === p.name);
  const active = bonds.filter((b) => b.status === "Active" || b.status === "Renewing").length;
  const renewing = bonds.filter((b) => b.status === "Renewing").length;
  const gai = GAI_META[p.gai];
  const GaiIcon = gai.icon;
  const TypeIcon = TYPE_ICON[p.type];
  const multi = isMultiIndividual(p.type);
  const showMembers = p.type !== "Individual";

  const summary = [
    { label: "Active exposure", value: p.exposure, mono: true },
    { label: "Active bonds", value: active },
    { label: "Renewing ≤ 90d", value: renewing, hot: renewing > 0 },
    { label: "Indemnitors", value: p.indemnitors },
    { label: "Credit tier", value: p.creditTier },
    { label: "Client since", value: p.since },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Users}
        title={p.name}
        crumbs={[{ label: "Principals", href: "/principals" }]}
        info="A principal is the agency's client — the obligor a bond is written on behalf of. This is their full book with you: bonds, exposure and indemnity."
      >
        <span className="hidden rounded-md bg-secondary px-2 py-1 text-[0.6875rem] font-medium text-secondary-foreground sm:inline">
          {p.type}
        </span>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 px-3"
          onClick={() =>
            downloadCsv(
              `${p.slug}-bonds`,
              ["Bond", "Bond type", "Penal sum", "Carrier", "Status", "Expiry"],
              bonds.map((b) => [b.id, b.bondTypeName, b.penalSum, b.carrier, b.status, b.expiry]),
            )
          }
        >
          <Download className="size-4" />
          Export bonds
        </Button>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-7 sm:px-8">
          {/* Identity + summary */}
          <div className="flex flex-wrap items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <TypeIcon className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-[1.25rem] font-semibold text-foreground">{p.name}</h1>
              <p className="text-[0.875rem] text-muted-foreground">
                {p.type} · {p.primaryClass} · client since {p.since}
              </p>
            </div>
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

          {/* Contact + indemnity */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {!showMembers && (
              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Contact</h2>
                <ul className="mt-3 space-y-2.5 text-[0.875rem]">
                  <li className="flex items-center gap-2.5">
                    <Mail className="size-4 shrink-0 text-muted-foreground" />
                    <span className="text-foreground">{emailFor(p.name)}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone className="size-4 shrink-0 text-muted-foreground" />
                    <span className="font-mono text-foreground">(602) 555-0{(p.since % 900) + 100}</span>
                  </li>
                </ul>
              </section>
            )}

            <section className={cn("rounded-xl border border-border bg-card p-4", showMembers && "sm:col-span-2")}>
              <h2 className="flex items-center justify-between text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
                Indemnity (GAI)
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", gai.chip)}>
                  <GaiIcon className="size-3" />
                  {p.gai}
                </span>
              </h2>
              <p className="mt-3 text-pretty text-[0.875rem] leading-snug text-muted-foreground">{gai.note}</p>
              {multi && (
                <p className="mt-2 flex items-start gap-1.5 text-pretty text-[0.8125rem] leading-snug text-warning-ink">
                  <Users className="mt-0.5 size-3.5 shrink-0" />
                  As a {p.type.toLowerCase()}, the indemnity must be signed by all {p.indemnitors} indemnitors — SuretyOS tracks each signature.
                </p>
              )}
            </section>
          </div>

          {/* Members & contacts */}
          {showMembers && <MembersSection p={p} />}

          {/* Bonds */}
          <section className="mt-6">
            <h2 className="mb-2 flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground">
              Bonds
              <span className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{bonds.length}</span>
            </h2>
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    <th className="px-4 py-2.5 font-semibold">Bond #</th>
                    <th className="px-3 py-2.5 font-semibold">Type</th>
                    <th className="hidden px-3 py-2.5 font-semibold md:table-cell">Carrier</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Penal sum</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                    <th className="hidden px-3 py-2.5 font-semibold sm:table-cell">Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {bonds.map((b) => (
                    <tr key={b.id} className="border-b border-border/70 last:border-0">
                      <td className="px-4 py-2.5 align-middle font-mono text-[0.75rem] tabular-nums text-muted-foreground">{b.id}</td>
                      <td className="px-3 py-2.5 align-middle text-[0.8125rem] text-foreground">{b.bondTypeName}</td>
                      <td className="hidden px-3 py-2.5 align-middle text-[0.8125rem] text-muted-foreground md:table-cell">{b.carrier}</td>
                      <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">{b.penalSum}</td>
                      <td className="px-3 py-2.5 align-middle">
                        <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", STATUS_CHIP[b.status])}>{b.status}</span>
                      </td>
                      <td className="hidden px-3 py-2.5 align-middle text-[0.8125rem] sm:table-cell">
                        {b.status === "Renewing" ? (
                          <span className="font-medium text-warning-ink">in {b.expiresInDays}d</span>
                        ) : (
                          <span className="text-muted-foreground">{b.expiry}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase();
}

function MembersSection({ p }: { p: PrincipalRow }) {
  const seed = React.useMemo(() => seedMembers(p), [p]);
  const members = usePrincipalMembers(p.slug, seed);
  const indemnitors = members.filter((m) => m.indemnitor).length;
  const noun =
    p.type === "Multi-individual law firm" ? "Partners & contacts"
    : p.type === "Company" ? "Officers & contacts"
    : "Members & contacts";

  return (
    <section className="mt-4">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground">
          {noun}
          <span className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{members.length}</span>
          {indemnitors > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-confirm-subtle px-2 py-0.5 text-[0.6875rem] font-medium text-confirm">
              <BadgeCheck className="size-3" />
              {indemnitors} on indemnity
            </span>
          )}
        </h2>
        <AddMemberDialog slug={p.slug} type={p.type} />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {members.map((m) => (
          <div key={m.id} className="group flex items-start gap-3 rounded-xl border border-border bg-card p-3.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-[0.75rem] font-semibold text-primary-foreground">
              {initials(m.name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="text-[0.875rem] font-semibold text-foreground">{m.name}</span>
                {m.indemnitor && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-confirm-subtle px-1.5 py-0.5 text-[0.625rem] font-medium text-confirm">
                    <BadgeCheck className="size-2.5" />
                    Indemnitor
                  </span>
                )}
              </div>
              <p className="text-[0.75rem] text-muted-foreground">{m.role}</p>
              <div className="mt-1.5 space-y-1 text-[0.8125rem]">
                <a href={`mailto:${m.email}`} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
                  <Mail className="size-3.5 shrink-0" />
                  <span className="truncate">{m.email}</span>
                </a>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="size-3.5 shrink-0" />
                  <span className="font-mono">{m.phone}</span>
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label={`Remove ${m.name}`}
              onClick={() => {
                removePrincipalMember(p.slug, m.id);
                toast.success(`${m.name} removed`);
              }}
              className="shrink-0 rounded-md p-1.5 text-muted-foreground/50 opacity-0 transition-all hover:bg-danger-subtle hover:text-danger-ink group-hover:opacity-100"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

const ROLE_SUGGEST: Record<PrincipalType, string> = {
  Individual: "Principal",
  Company: "President",
  "Multi-individual law firm": "Partner",
  "Professional guardian": "Case Manager",
  "Multi-individual professional guardian": "Co-Guardian",
};

function AddMemberDialog({ slug, type }: { slug: string; type: PrincipalType }) {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [role, setRole] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [indemnitor, setIndemnitor] = React.useState(true);

  const reset = () => { setName(""); setRole(""); setEmail(""); setPhone(""); setIndemnitor(true); };
  const canSave = name.trim().length > 1 && email.trim().includes("@");

  const save = () => {
    const member: PrincipalMember = {
      id: `${slug}-u${Date.now()}`,
      name: name.trim(),
      role: role.trim() || ROLE_SUGGEST[type],
      email: email.trim(),
      phone: phone.trim() || "(602) 555-0100",
      indemnitor,
    };
    addPrincipalMember(slug, member);
    toast.success(`${member.name} added`, { icon: <Plus className="size-4 text-confirm" /> });
    setOpen(false);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" variant="outline" className="shrink-0 gap-1.5 px-3" />}>
        <Plus className="size-4" />
        Add member
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="size-4 text-confirm" />
            Add a member
          </DialogTitle>
          <DialogDescription>
            A partner, co-fiduciary, officer or office contact attached to this principal.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3.5">
          <Field label="Full name">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maria Calderon" autoFocus />
          </Field>
          <Field label="Role">
            <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder={ROLE_SUGGEST[type]} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email">
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@firm.com" type="email" />
            </Field>
            <Field label="Phone">
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(602) 555-0100" />
            </Field>
          </div>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-sunken/60 px-3 py-2.5">
            <span className="min-w-0">
              <span className="block text-[0.875rem] font-medium text-foreground">On the indemnity (GAI)</span>
              <span className="block text-[0.75rem] text-muted-foreground">Counts toward required indemnitor signatures.</span>
            </span>
            <Switch checked={indemnitor} onCheckedChange={setIndemnitor} className="shrink-0" />
          </label>
        </div>

        <DialogFooter showCloseButton>
          <Button onClick={save} disabled={!canSave} className="gap-1.5">
            <Plus className="size-4" />
            Add member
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
