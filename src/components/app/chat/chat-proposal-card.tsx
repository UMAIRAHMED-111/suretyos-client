"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Check, X, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PROPOSALS, AUDIT_BY_PROPOSAL } from "@/lib/console-data";
import { DeskBadge } from "../desk-badge";
import { ValidationStrip } from "../validation-strip";
import { ConfirmPill } from "../confirm-pill";
import { ProvenanceIcon } from "../provenance";
import { Button } from "@/components/ui/button";
import { useChat } from "./chat-provider";

export function ChatProposalCard({ proposalId }: { proposalId: string }) {
  const proposal = PROPOSALS.find((p) => p.id === proposalId);
  const { getHandlers } = useChat();
  const [resolved, setResolved] = React.useState<null | "confirmed" | "denied">(
    null,
  );

  if (!proposal) return null;

  const handlers = getHandlers(proposalId);

  const onConfirm = () => {
    handlers?.onConfirm();
    setResolved("confirmed");
    toast.success(proposal.resolvedLabel, {
      icon: <Check className="size-4 text-confirm" />,
    });
  };
  const onDeny = () => {
    handlers?.onDeny();
    setResolved("denied");
  };

  const [showDetails, setShowDetails] = React.useState(false);
  const reduce = useReducedMotion();
  const audit = AUDIT_BY_PROPOSAL[proposalId] ?? [];

  const facts = proposal.fields
    .filter((f) => f.label !== proposal.amountLabel && f.label !== "Penal sum")
    .slice(0, 2);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <DeskBadge desk={proposal.desk} />
          <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
            {proposal.id}
          </span>
        </div>

        <h4 className="mt-2.5 text-pretty text-[0.9375rem] font-semibold leading-snug text-foreground">
          {proposal.headline}
        </h4>

        {proposal.amountValue && (
          <div className="mt-2.5 flex flex-wrap items-end gap-x-5 gap-y-1.5">
            <div>
              <div className="text-[0.625rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                {proposal.amountLabel}
              </div>
              <div className="font-mono text-lg font-semibold tabular-nums leading-tight text-foreground">
                {proposal.amountValue}
              </div>
            </div>
            {facts.map((f) => (
              <div key={f.label} className="min-w-0">
                <div className="text-[0.625rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                  {f.label}
                </div>
                <div className="truncate text-[0.8125rem] font-medium text-foreground/90">
                  {f.value}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 rounded-lg bg-surface-sunken px-3 py-2.5">
          <ValidationStrip checks={proposal.checks} dense />
        </div>

        {/* Parsed fields + source + audit (the full work surface, in-thread) */}
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="mt-3 flex w-full items-center gap-1.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronDown
            className={cn("size-3.5 transition-transform", showDetails && "rotate-180")}
          />
          {showDetails ? "Hide" : "View"} parsed fields & audit
        </button>
        <AnimatePresence initial={false}>
          {showDetails && (
            <motion.div
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-3 pt-3">
                <dl className="overflow-hidden rounded-lg border border-border">
                  {proposal.fields.map((f, i) => (
                    <div
                      key={f.label}
                      className={cn(
                        "flex items-baseline justify-between gap-4 px-3 py-1.5",
                        i % 2 === 1 && "bg-surface-sunken",
                      )}
                    >
                      <dt className="shrink-0 text-[0.8125rem] text-muted-foreground">
                        {f.label}
                      </dt>
                      <dd
                        className={cn(
                          "min-w-0 truncate text-right text-[0.8125rem] font-medium text-foreground",
                          f.mono && "font-mono tabular-nums",
                        )}
                      >
                        {f.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="flex items-start gap-1.5 rounded-lg bg-surface-sunken px-3 py-2 text-[0.8125rem] text-muted-foreground">
                  <span className="mt-0.5 text-foreground">
                    <ProvenanceIcon kind={proposal.provenance.kind} />
                  </span>
                  <span className="text-pretty">{proposal.provenance.label}</span>
                </div>

                {audit.length > 0 && (
                  <ol className="relative space-y-2 pl-4">
                    <span className="absolute left-[3px] top-1 bottom-1 w-px bg-border" aria-hidden />
                    {audit.map((a, i) => (
                      <li key={i} className="relative">
                        <span className="absolute -left-4 top-1 size-1.5 rounded-full bg-confirm ring-2 ring-card" aria-hidden />
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                            {a.time}
                          </span>
                          <span className="text-[0.8125rem] font-medium text-foreground">
                            {a.actor}
                          </span>
                        </div>
                        <p className="text-[0.8125rem] text-muted-foreground">{a.action}</p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="border-t border-border/70 bg-card px-4 py-3">
        {resolved === null ? (
          <div className="flex items-center gap-2">
            <ConfirmPill
              label={proposal.confirmLabel}
              blocked={proposal.blocked}
              onConfirm={onConfirm}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={onDeny}
              className="h-9 gap-1.5 text-muted-foreground hover:text-danger-ink"
            >
              <X className="size-3.5" />
              Deny
            </Button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-[0.8125rem] font-medium"
          >
            {resolved === "confirmed" ? (
              <>
                <span className="flex size-5 items-center justify-center rounded-full bg-confirm text-confirm-foreground">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <span className="text-foreground">{proposal.resolvedLabel}</span>
              </>
            ) : (
              <span className="text-muted-foreground">
                Denied — returned to the desk to revise.
              </span>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
