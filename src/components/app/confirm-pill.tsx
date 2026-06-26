"use client";

import * as React from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type PillState = "idle" | "working" | "done";

interface ConfirmPillProps {
  label: string;
  /** Called once the satisfying confirm sequence resolves. */
  onConfirm: () => void;
  /** A blocker is being cleared rather than a clean bind. */
  blocked?: boolean;
  size?: "default" | "lg";
  className?: string;
}

/**
 * The most-touched control in the product. A single deliberate action that
 * turns AI work into a bound, real-world outcome — so it gets weight: a firm
 * press, a brief "binding…" beat, then a success check before it resolves.
 */
export function ConfirmPill({
  label,
  onConfirm,
  blocked = false,
  size = "default",
  className,
}: ConfirmPillProps) {
  const [state, setState] = React.useState<PillState>("idle");
  const reduce = useReducedMotion();

  const run = React.useCallback(() => {
    if (state !== "idle") return;
    if (reduce) {
      setState("done");
      onConfirm();
      return;
    }
    setState("working");
    window.setTimeout(() => setState("done"), 620);
    window.setTimeout(() => onConfirm(), 1180);
  }, [state, reduce, onConfirm]);

  return (
    <motion.button
      type="button"
      onClick={run}
      disabled={state !== "idle"}
      aria-label={label}
      whileTap={state === "idle" ? { scale: 0.97 } : undefined}
      transition={{ type: "spring", stiffness: 600, damping: 30 }}
      className={cn(
        "relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-semibold text-confirm-foreground shadow-[var(--shadow-pill)] outline-none transition-colors",
        "bg-confirm hover:bg-confirm-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:opacity-100",
        size === "lg"
          ? "h-11 px-6 text-[0.9375rem]"
          : "h-9 px-4 text-[0.875rem]",
        className,
      )}
    >
      {/* Fill sweep on confirm */}
      <AnimatePresence>
        {state !== "idle" && (
          <motion.span
            aria-hidden
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 origin-left bg-[oklch(0.5_0.13_168)]"
          />
        )}
      </AnimatePresence>

      <span className="relative z-10 inline-flex items-center gap-2">
        <AnimatePresence mode="wait" initial={false}>
          {state === "idle" && (
            <motion.span
              key="idle"
              className="inline-flex items-center gap-2"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <ShieldCheck className="size-4" />
              {label}
            </motion.span>
          )}
          {state === "working" && (
            <motion.span
              key="working"
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Loader2 className="size-4 animate-spin" />
              {blocked ? "Clearing…" : "Binding…"}
            </motion.span>
          )}
          {state === "done" && (
            <motion.span
              key="done"
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
            >
              <Check className="size-4" strokeWidth={3} />
              Confirmed
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
}
