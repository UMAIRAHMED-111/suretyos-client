"use client";

import * as React from "react";
import { ScrollText, Search, Download, Bot, User, RefreshCw, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ACTIVITY, type ActorKind } from "@/lib/activity";
import { downloadCsv } from "@/lib/export-csv";

const KINDS: { value: ActorKind | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "agent", label: "Agent" },
  { value: "human", label: "Human" },
  { value: "system", label: "System" },
];

const KIND_META: Record<ActorKind, { icon: typeof Bot; chip: string }> = {
  agent: { icon: Bot, chip: "bg-confirm-subtle text-confirm" },
  human: { icon: User, chip: "bg-secondary text-secondary-foreground" },
  system: { icon: RefreshCw, chip: "bg-info-subtle text-info-ink" },
};

export default function ActivityPage() {
  const [q, setQ] = React.useState("");
  const [kind, setKind] = React.useState<ActorKind | "all">("all");

  const filtered = ACTIVITY.filter((e) => {
    if (kind !== "all" && e.kind !== kind) return false;
    if (q.trim()) {
      const hay = `${e.actor} ${e.action} ${e.ref ?? ""}`.toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  // Group by day, preserving order.
  const groups: { day: string; items: typeof filtered }[] = [];
  for (const e of filtered) {
    const last = groups[groups.length - 1];
    if (last && last.day === e.day) last.items.push(e);
    else groups.push({ day: e.day, items: [e] });
  }

  const exportCsv = () =>
    downloadCsv(
      "suretyos-agent-activity",
      ["Day", "Time", "Actor", "Type", "Action", "Reference"],
      filtered.map((e) => [e.day, e.time, e.actor, e.kind, e.action, e.ref ?? ""]),
    );

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={ScrollText}
        title="Agent Activity"
        info="Every agent action and every human confirm — timestamped and attributable to a licensed user. This is the immutable E&O and regulatory record behind 'AI proposes, you confirm.'"
      >
        <Button variant="outline" size="sm" className="gap-1.5 px-3" onClick={exportCsv}>
          <Download className="size-4" />
          Export
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3 sm:px-6">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search actions, actors, bond #…" className="h-9 pl-9" />
        </div>
        <div className="flex items-center rounded-lg border border-border p-0.5">
          {KINDS.map((k) => (
            <button
              key={k.value}
              onClick={() => setKind(k.value)}
              className={cn(
                "rounded-md px-2.5 py-1 text-[0.8125rem] font-medium transition-colors",
                kind === k.value ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {k.label}
            </button>
          ))}
        </div>
        <span className="ml-auto text-[0.8125rem] text-muted-foreground">
          <span className="font-mono tabular-nums text-foreground">{filtered.length}</span> events
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8">
          {groups.map((g) => (
            <section key={g.day} className="mb-7">
              <h3 className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
                {g.day}
              </h3>
              <ol className="relative space-y-3 pl-5">
                <span className="absolute left-[6px] top-1 bottom-1 w-px bg-border" aria-hidden />
                {g.items.map((e) => {
                  const meta = KIND_META[e.kind];
                  const Icon = meta.icon;
                  return (
                    <li key={e.id} className="relative">
                      <span className={cn("absolute -left-5 top-0.5 flex size-3.5 items-center justify-center rounded-full ring-2 ring-background", meta.chip)}>
                        <Icon className="size-2.5" />
                      </span>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-[0.875rem] font-medium text-foreground">{e.actor}</span>
                        <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">{e.time}</span>
                        {e.ref && (
                          <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                            <Link2 className="size-3" />
                            {e.ref}
                          </span>
                        )}
                      </div>
                      <p className="text-[0.875rem] text-muted-foreground">{e.action}</p>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}

          {filtered.length === 0 && (
            <p className="py-12 text-center text-[0.875rem] text-muted-foreground">No events match.</p>
          )}
        </div>
      </div>
    </div>
  );
}
