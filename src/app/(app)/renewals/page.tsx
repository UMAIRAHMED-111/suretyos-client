"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  RefreshCw,
  Check,
  TriangleAlert,
  ArrowRight,
  CircleCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { ConfirmPill } from "@/components/app/confirm-pill";
import { Button } from "@/components/ui/button";
import { RENEWALS, RENEWAL_SUMMARY } from "@/lib/renewals";

const WINDOWS = [90, 60, 30] as const;

export default function RenewalsPage() {
  const [win, setWin] = React.useState<number>(90);
  const [cleanConfirmed, setCleanConfirmed] = React.useState(false);

  const inWindow = RENEWALS.filter((r) => r.expiresInDays <= win);
  const exceptions = inWindow.filter((r) => !r.clean);
  const clean = inWindow.filter((r) => r.clean);

  const confirmAllClean = () => {
    setCleanConfirmed(true);
    toast.success(
      `${clean.length} bonds renewed — ${RENEWAL_SUMMARY.cleanPremium} premium retained`,
      { icon: <Check className="size-4 text-confirm" /> },
    );
  };

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={RefreshCw}
        title="Renewals"
        info="Every active bond's expiry is watched. SuretyOS drafts continuation certificates ahead of each anniversary — confirm the clean ones in one action and work the exceptions individually. A missed renewal is the agency's biggest E&O exposure."
      >
        <div className="flex items-center rounded-lg border border-border p-0.5">
          {WINDOWS.map((w) => (
            <button
              key={w}
              onClick={() => setWin(w)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[0.8125rem] font-medium transition-colors",
                win === w ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {w}d
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8">
          {/* Summary banner */}
          <div className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-balance font-serif text-xl font-medium leading-snug text-foreground">
              {inWindow.length} bonds renew in the next {win} days —{" "}
              <span className="text-confirm">SuretyOS prepared {clean.length}.</span>
            </h2>
            <p className="mt-1 text-[0.875rem] text-muted-foreground">
              {clean.length} continuation certificates drafted and priced.{" "}
              <span className="font-medium text-warning-ink">{exceptions.length} need your attention.</span>
            </p>
            <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-surface-sunken">
              <div className="h-full bg-confirm" style={{ width: `${(clean.length / Math.max(inWindow.length, 1)) * 100}%` }} />
              <div className="h-full flex-1 bg-warning/70" />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {cleanConfirmed ? (
                <span className="inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-confirm">
                  <CircleCheck className="size-4" /> {clean.length} clean renewals issued
                </span>
              ) : (
                <ConfirmPill label={`Confirm all ${clean.length} clean renewals`} onConfirm={confirmAllClean} />
              )}
              <span className="text-[0.8125rem] text-muted-foreground">
                <span className="font-mono tabular-nums text-foreground">{RENEWAL_SUMMARY.cleanPremium}</span> premium retained
              </span>
            </div>
          </div>

          {/* Exceptions */}
          {exceptions.length > 0 && (
            <section className="mt-8">
              <h3 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground">
                <TriangleAlert className="size-4 text-warning-ink" />
                Needs attention
                <span className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{exceptions.length}</span>
              </h3>
              <div className="mt-3 space-y-2.5">
                {exceptions.map((r) => (
                  <div key={r.id} className="rounded-xl border border-warning/30 bg-warning-subtle/40 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-[0.9375rem] font-semibold text-foreground">{r.principal}</span>
                          <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">{r.bondId}</span>
                        </div>
                        <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{r.bondTypeName}</p>
                        <p className="mt-2 flex items-start gap-1.5 text-[0.875rem] font-medium text-warning-ink">
                          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                          {r.exception}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-[0.8125rem] font-semibold tabular-nums text-foreground">{r.premium}</div>
                        <div className="text-[0.75rem] text-warning-ink">in {r.expiresInDays}d</div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <Button variant="outline" size="sm" className="gap-1.5 px-3">
                        Resolve <ArrowRight className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Clean / prepared */}
          <section className="mt-8">
            <h3 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground">
              <CircleCheck className="size-4 text-confirm" />
              Prepared & clean
              <span className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{clean.length}</span>
            </h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
              {clean.map((r, i) => (
                <div
                  key={r.id}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3",
                    i !== clean.length - 1 && "border-b border-border/70",
                    cleanConfirmed && "opacity-55",
                  )}
                >
                  <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", cleanConfirmed ? "bg-confirm text-confirm-foreground" : "bg-confirm-subtle text-confirm")}>
                    <Check className="size-4" strokeWidth={2.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[0.875rem] font-medium text-foreground">{r.principal}</div>
                    <div className="truncate text-[0.75rem] text-muted-foreground">{r.bondTypeName} · {r.carrier}</div>
                  </div>
                  <div className="hidden text-right sm:block">
                    <div className="font-mono text-[0.8125rem] font-semibold tabular-nums text-foreground">{r.premium}</div>
                    <div className="text-[0.75rem] text-muted-foreground">renews in {r.expiresInDays}d</div>
                  </div>
                </div>
              ))}
              {clean.length === 0 && <p className="px-4 py-8 text-center text-[0.875rem] text-muted-foreground">Nothing clean in this window.</p>}
            </div>
          </section>

          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}
