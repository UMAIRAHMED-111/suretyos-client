"use client";

import { Clock, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Proposal } from "@/lib/console-data";
import { DeskBadge, ConfidenceTag } from "./desk-badge";
import { ValidationStrip } from "./validation-strip";
import { ConfirmPill } from "./confirm-pill";
import { ProvenanceIcon } from "./provenance";
import { InfoTip } from "./info-tip";
import { Button } from "@/components/ui/button";

interface ProposalCardProps {
  proposal: Proposal;
  selected: boolean;
  onSelect: () => void;
  onConfirm: () => void;
  onDeny: () => void;
}

export function ProposalCard({
  proposal,
  selected,
  onSelect,
  onConfirm,
  onDeny,
}: ProposalCardProps) {
  // Two secondary facts beneath the headline (skip the penal-sum row — it's the hero number).
  const facts = proposal.fields
    .filter((f) => f.label !== proposal.amountLabel && f.label !== "Penal sum")
    .slice(0, 2);

  return (
    <article
      onClick={onSelect}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "group relative cursor-pointer rounded-xl border bg-card p-5 text-left shadow-[var(--shadow-card)] transition-all duration-200",
        "hover:shadow-[var(--shadow-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        selected
          ? "border-confirm/50 ring-1 ring-confirm/40"
          : "border-border hover:border-border",
        proposal.blocked && "border-danger/30",
      )}
    >
      {/* Meta row */}
      <div className="flex items-center justify-between gap-3">
        <DeskBadge desk={proposal.desk} />
        <div className="flex items-center gap-3">
          {proposal.urgency && (
            <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-warning-ink">
              <Clock className="size-3.5" />
              {proposal.urgency}
            </span>
          )}
          <ConfidenceTag confidence={proposal.confidence} />
        </div>
      </div>

      {/* Headline */}
      <h3 className="mt-3 text-pretty text-[1.0625rem] font-semibold leading-snug tracking-[-0.005em] text-foreground">
        {proposal.headline}
      </h3>

      {/* Hero number + secondary facts */}
      {proposal.amountValue && (
        <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <div className="text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">
              {proposal.amountLabel}
            </div>
            <div className="font-mono text-2xl font-semibold tabular-nums leading-tight text-foreground">
              {proposal.amountValue}
            </div>
          </div>
          {facts.map((f) => (
            <div key={f.label} className="min-w-0">
              <div className="text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                {f.label}
              </div>
              <div
                className={cn(
                  "truncate text-sm font-medium text-foreground/90",
                  f.mono && "font-mono tabular-nums",
                )}
              >
                {f.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* What the agent did */}
      <div className="mt-4">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
          What SuretyOS did
        </p>
        <ul className="mt-2 space-y-1.5">
          {proposal.did.map((line, i) => (
            <li
              key={i}
              className="flex gap-2.5 text-[0.875rem] leading-snug text-muted-foreground"
            >
              <span
                className="mt-[0.45rem] size-1 shrink-0 rounded-full bg-confirm/70"
                aria-hidden
              />
              <span className="text-pretty">{line}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Validation */}
      <div className="mt-4 rounded-lg bg-surface-sunken px-3.5 py-3">
        <ValidationStrip checks={proposal.checks} dense />
      </div>

      {proposal.note && (
        <p className="mt-3 text-[0.8125rem] italic text-muted-foreground">
          {proposal.note}
        </p>
      )}

      {/* Actions */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <ConfirmPill
            label={proposal.confirmLabel}
            blocked={proposal.blocked}
            onConfirm={onConfirm}
          />
          <Button
            variant="ghost"
            size="sm"
            className="h-9 gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Pencil className="size-3.5" />
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDeny}
            className="h-9 gap-1.5 text-muted-foreground hover:text-danger-ink"
          >
            <X className="size-3.5" />
            Deny
          </Button>
          <InfoTip className="ml-0.5">
            The confirm pill turns the agent&apos;s work into a bound, real-world
            outcome. Only a licensed producer can confirm — and every confirm is
            timestamped in the Agent Activity log. AI proposes; you confirm.
          </InfoTip>
        </div>
      </div>

      {/* Provenance */}
      <div className="mt-3 flex items-center gap-1.5 border-t border-border/70 pt-3 text-[0.75rem] text-muted-foreground">
        <ProvenanceIcon kind={proposal.provenance.kind} />
        <span className="truncate">{proposal.provenance.label}</span>
      </div>
    </article>
  );
}
