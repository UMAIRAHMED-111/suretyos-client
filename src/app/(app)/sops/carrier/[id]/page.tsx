"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ClipboardList,
  ShieldCheck,
  Pencil,
  Check,
  X,
  BadgeCheck,
  User,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { BrandLogo } from "@/components/app/brand-logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getCarrierSop } from "@/lib/carriers";
import { useCarrier } from "@/lib/carrier-store";

export default function CarrierSopPage() {
  const params = useParams();
  const id = String(params.id);
  const carrier = useCarrier(id);

  const sop = React.useMemo(() => (carrier ? getCarrierSop(carrier) : null), [carrier]);
  const [editing, setEditing] = React.useState(false);
  const [override, setOverride] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");

  if (!carrier || !sop) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader icon={ClipboardList} title="Carrier SOP" crumbs={[{ label: "SOPs", href: "/sops" }]} />
        <div className="flex flex-1 items-center justify-center p-6 text-[0.9375rem] text-muted-foreground">
          Carrier not found.
        </div>
      </div>
    );
  }

  const body = override ?? sop.body;
  const start = () => { setDraft(body); setEditing(true); };
  const save = () => {
    setOverride(draft);
    setEditing(false);
    toast.success("Carrier SOP saved", { icon: <Check className="size-4 text-confirm" /> });
  };

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={ClipboardList}
        title={carrier.name}
        crumbs={[{ label: "SOPs", href: "/sops" }]}
      >
        <Link
          href={`/carriers/${carrier.id}`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 px-3")}
        >
          <ShieldCheck className="size-4" />
          Open carrier
        </Link>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-5 py-7 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <article className="min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <BrandLogo domain={carrier.domain} name={carrier.name} size={40} />
                  <h2 className="text-balance font-serif text-2xl font-medium tracking-[-0.01em] text-foreground">
                    {sop.title}
                  </h2>
                </div>
                {editing ? (
                  <div className="flex shrink-0 gap-1.5">
                    <Button size="sm" onClick={save} className="gap-1.5 px-3"><Check className="size-4" /> Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(false)} className="gap-1.5"><X className="size-4" /> Cancel</Button>
                  </div>
                ) : (
                  <Button size="sm" variant="outline" onClick={start} className="shrink-0 gap-1.5 px-3"><Pencil className="size-3.5" /> Edit</Button>
                )}
              </div>

              <p className="mt-2 text-pretty text-[0.9375rem] text-muted-foreground">{sop.summary}</p>

              <div className="mt-5">
                {editing ? (
                  <Textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="min-h-[28rem] font-sans text-[0.9375rem] leading-relaxed"
                    aria-label="Carrier SOP body"
                  />
                ) : (
                  <div className="max-w-[68ch] space-y-3.5">
                    {body.split("\n\n").map((para, i) => (
                      <p key={i} className="text-pretty text-[0.9375rem] leading-relaxed text-foreground/90">{para}</p>
                    ))}
                  </div>
                )}
              </div>
            </article>

            <aside className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">Market</h3>
                <dl className="mt-3 space-y-2.5 text-[0.8125rem]">
                  <MetaRow icon={ShieldCheck} label="AM Best" value={carrier.amBest} />
                  <MetaRow icon={BadgeCheck} label="NAIC" value={carrier.naic} mono />
                  <MetaRow icon={User} label="Underwriter" value={carrier.underwriter} />
                  <MetaRow icon={History} label="Commission" value={`${carrier.commissionRate}%`} mono />
                </dl>
              </div>
              <div className="rounded-xl border border-border bg-surface-sunken p-4">
                <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                  This is the carrier-side companion to each bond type&apos;s SOP. Keep it in step with the carrier&apos;s{" "}
                  <Link href={`/carriers/${carrier.id}`} className="font-medium text-foreground underline underline-offset-2">
                    configuration
                  </Link>{" "}
                  — appetite, limits and rail.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ icon: Icon, label, value, mono = false }: { icon: typeof User; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className={mono ? "font-mono tabular-nums text-foreground" : "text-foreground"}>{value}</dd>
    </div>
  );
}
