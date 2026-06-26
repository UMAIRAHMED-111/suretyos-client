"use client";

import { RefreshCw, ArrowRight } from "lucide-react";
import { ConfirmPill } from "./confirm-pill";
import { Button } from "@/components/ui/button";
import { RENEWAL_BATCH as R } from "@/lib/console-data";

export function RenewalBanner({
  onConfirmClean,
}: {
  onConfirmClean: () => void;
}) {
  const pct = Math.round((R.prepared / R.total) * 100);
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-confirm-subtle text-confirm">
            <RefreshCw className="size-[1.15rem]" />
          </span>
          <div className="min-w-0">
            <h3 className="text-pretty text-[1.0625rem] font-semibold leading-snug text-foreground">
              {R.total} bonds renew in the next {R.window} days —{" "}
              <span className="text-confirm">SuretyOS prepared {R.prepared}.</span>
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {R.prepared} continuation certificates drafted, premiums computed and
              invoices queued.{" "}
              <span className="font-medium text-warning-ink">
                {R.exceptions} need your attention.
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Prepared / exceptions meter */}
      <div className="mt-4">
        <div className="flex h-2 overflow-hidden rounded-full bg-surface-sunken">
          <div
            className="h-full bg-confirm"
            style={{ width: `${pct}%` }}
            aria-hidden
          />
          <div className="h-full flex-1 bg-warning/70" aria-hidden />
        </div>
        <div className="mt-2 flex items-center justify-between text-[0.75rem] text-muted-foreground">
          <span>
            <span className="font-mono tabular-nums text-foreground">
              {R.cleanPremium}
            </span>{" "}
            clean ·{" "}
            <span className="font-mono tabular-nums text-foreground">
              {R.premiumAtStake}
            </span>{" "}
            total premium at stake
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ConfirmPill
          label={`Confirm all ${R.prepared} clean renewals`}
          onConfirm={onConfirmClean}
        />
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 text-foreground"
        >
          Review {R.exceptions} exceptions
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
