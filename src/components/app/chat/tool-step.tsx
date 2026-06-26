"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Zap, ChevronRight } from "lucide-react";
import type { ToolStep } from "@/lib/chat-data";

export function ToolSteps({ steps }: { steps: ToolStep[] }) {
  return (
    <div className="space-y-1">
      {steps.map((step, i) => (
        <ToolStepChip key={i} step={step} />
      ))}
    </div>
  );
}

function ToolStepChip({ step }: { step: ToolStep }) {
  const [open, setOpen] = React.useState(false);
  const reduce = useReducedMotion();
  const hasDetail = Boolean(step.detail);

  return (
    <div className="rounded-lg border border-border/70 bg-surface-sunken/60">
      <button
        type="button"
        onClick={() => hasDetail && setOpen((v) => !v)}
        aria-expanded={hasDetail ? open : undefined}
        className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left"
      >
        <Zap className="size-3.5 shrink-0 text-confirm" />
        <span className="flex-1 truncate text-[0.8125rem] text-muted-foreground">
          {step.label}
        </span>
        {hasDetail && (
          <ChevronRight
            className={`size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${
              open ? "rotate-90" : ""
            }`}
          />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && step.detail && (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="px-2.5 pb-2 pl-7 text-[0.75rem] leading-snug text-muted-foreground">
              {step.detail}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
