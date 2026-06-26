"use client";

import Link from "next/link";
import {
  ClipboardList,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  User,
  Boxes,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { BrandLogo } from "@/components/app/brand-logo";
import { BOND_TYPES } from "@/lib/playbooks";
import { useCarriers } from "@/lib/carrier-store";
import type { CarrierStatus } from "@/lib/carriers";

const CARRIER_STATUS_CHIP: Record<CarrierStatus, string> = {
  Active: "bg-confirm-subtle text-confirm",
  Reconnect: "bg-warning-subtle text-warning-ink",
  Onboarding: "bg-info-subtle text-info-ink",
};

export default function SopsPage() {
  const carriers = useCarriers();

  const bondRows = BOND_TYPES.map((bt) => ({
    id: bt.id,
    title: `${bt.name} — SOP`,
    meta: bt.bondClass,
    owner: bt.owner,
    updated: bt.updated,
    version: bt.built ? (bt.id === "probate-administrator" ? "v3" : "v2") : "—",
    documented: bt.built,
  }));

  const documented = bondRows.filter((r) => r.documented).length;
  const total = bondRows.length + carriers.length;

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={ClipboardList}
        title="SOPs"
        info="Standard operating procedures, in two registers: how you place each bond type, and how you submit to and work each carrier. The human-readable companion to your workflows."
      >
        <span className="hidden text-[0.8125rem] text-muted-foreground sm:inline">
          <span className="font-mono tabular-nums text-foreground">{total}</span> procedures
        </span>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8">
          {/* Bond type SOPs */}
          <SectionHeading icon={Boxes} title="Bond type procedures" count={`${documented}/${bondRows.length} documented`} />
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {bondRows.map((r, i) => (
              <Link
                key={r.id}
                href={`/sops/${r.id}`}
                className={cn(
                  "group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent/40 sm:px-5",
                  i !== bondRows.length - 1 && "border-b border-border",
                )}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                  <ClipboardList className="size-[1.05rem]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="truncate text-[0.9375rem] font-semibold text-foreground">{r.title}</span>
                    <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[0.6875rem] font-medium text-secondary-foreground">{r.meta}</span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
                    <User className="size-3.5" />
                    {r.owner} · updated {r.updated}
                  </p>
                </div>
                <span className="hidden font-mono text-[0.8125rem] tabular-nums text-muted-foreground sm:block">{r.version}</span>
                {r.documented ? (
                  <span className="hidden items-center gap-1.5 rounded-full bg-confirm-subtle px-2.5 py-1 text-[0.6875rem] font-medium text-confirm sm:inline-flex">
                    <CircleCheck className="size-3.5" /> Documented
                  </span>
                ) : (
                  <span className="hidden items-center gap-1.5 rounded-full bg-warning-subtle px-2.5 py-1 text-[0.6875rem] font-medium text-warning-ink sm:inline-flex">
                    <CircleDashed className="size-3.5" /> Not documented
                  </span>
                )}
                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>

          {/* Carrier SOPs */}
          <div className="mt-9">
            <SectionHeading icon={ShieldCheck} title="Carrier procedures" count={`${carriers.length} markets`} />
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              {carriers.map((c, i) => (
                <Link
                  key={c.id}
                  href={`/sops/carrier/${c.id}`}
                  className={cn(
                    "group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent/40 sm:px-5",
                    i !== carriers.length - 1 && "border-b border-border",
                  )}
                >
                  <BrandLogo domain={c.domain} name={c.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="truncate text-[0.9375rem] font-semibold text-foreground">{c.name} — SOP</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", CARRIER_STATUS_CHIP[c.status])}>{c.status}</span>
                    </div>
                    <p className="mt-0.5 truncate text-[0.8125rem] text-muted-foreground">{c.appetite.join(" · ")}</p>
                  </div>
                  <span className="hidden font-mono text-[0.8125rem] tabular-nums text-muted-foreground sm:block">{c.singleLimit}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, count }: { icon: typeof Boxes; title: string; count: string }) {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      <Icon className="size-4 text-muted-foreground" />
      <h2 className="text-[0.9375rem] font-semibold text-foreground">{title}</h2>
      <span className="text-[0.8125rem] text-muted-foreground">· {count}</span>
    </div>
  );
}
