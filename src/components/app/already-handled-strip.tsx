"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronDown, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { DESKS } from "@/lib/desks";
import type { HandledItem } from "@/lib/console-data";

export function AlreadyHandledStrip({
  items,
  defaultOpen = false,
}: {
  items: HandledItem[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const reduce = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface-sunken">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/40"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-confirm-subtle text-confirm">
          <CheckCheck className="size-4" />
        </span>
        <span className="flex-1 text-[0.875rem] text-foreground">
          SuretyOS completed{" "}
          <span className="font-semibold">{items.length} actions</span> today
          without needing you.
        </span>
        <span className="hidden text-[0.75rem] text-muted-foreground sm:inline">
          {open ? "Hide" : "Review"}
        </span>
        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ul className="border-t border-border/70 px-2 py-1.5">
              {items.map((item) => {
                const desk = DESKS[item.desk];
                const Icon = desk.icon;
                return (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-md px-2 py-2 ledger-rule last:[background-image:none]"
                  >
                    <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                      {item.time}
                    </span>
                    <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="w-[5.5rem] shrink-0 truncate text-[0.6875rem] font-medium uppercase tracking-[0.05em] text-muted-foreground">
                      {desk.label}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground/80">
                      {item.summary}
                    </span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
