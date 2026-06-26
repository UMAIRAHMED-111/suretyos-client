"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Search, Check, Inbox } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ProposalCard } from "./proposal-card";
import { AlreadyHandledStrip } from "./already-handled-strip";
import { RenewalBanner } from "./renewal-banner";
import { InfoTip } from "./info-tip";
import { useChat } from "./chat/chat-provider";
import { DESKS } from "@/lib/desks";
import {
  PROPOSALS,
  HANDLED_ITEMS,
  CURRENT_USER,
  RENEWAL_BATCH,
  TODAY,
  AGENCY,
  type Proposal,
  type HandledItem,
} from "@/lib/console-data";
import {
  useStoredSubmissions,
  confirmStoredSubmission,
  dismissStoredSubmission,
  type StoredSubmission,
} from "@/lib/submission-store";

function storedToProposal(s: StoredSubmission): Proposal {
  return {
    id: s.id,
    desk: "intake",
    confidence: "high",
    headline: `New ${s.bondTypeName} — ${s.principal}`,
    did: [
      "A client just submitted the shared intake form.",
      `Parsed the request, classified it ${s.bondClass}, and matched the obligee form.`,
      `Opened submission ${s.id} — ready for your confirm.`,
    ],
    amountLabel: "Penal sum",
    amountValue: s.penalSum,
    fields: s.fields,
    checks: [
      { kind: "pass", label: "Required fields complete" },
      { kind: "pass", label: "Obligee-approved form matched" },
    ],
    provenance: { kind: "web", label: "Shared intake form" },
    confirmLabel: "Confirm & open submission",
    resolvedLabel: `Intake confirmed — ${s.id} opened in Submissions`,
  };
}

export function OperatorConsole() {
  const params = useSearchParams();
  const deskFilter = params.get("desk");
  const reduce = useReducedMotion();
  const chat = useChat();

  const [pending, setPending] = React.useState<Proposal[]>(PROPOSALS);
  const [handled, setHandled] = React.useState<HandledItem[]>(HANDLED_ITEMS);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  // Live intakes from the shared public form (closes the loop).
  const storedNew = useStoredSubmissions().filter((s) => s.stage === "New");

  const confirmStored = React.useCallback((s: StoredSubmission) => {
    confirmStoredSubmission(s.id);
    toast.success(`Intake confirmed — ${s.id} opened in Submissions`, {
      icon: <Check className="size-4 text-confirm" />,
    });
  }, []);
  const dismissStored = React.useCallback((s: StoredSubmission) => {
    dismissStoredSubmission(s.id);
    toast(`Dismissed ${s.id}`, { description: "Removed from your queue." });
  }, []);

  const resolve = React.useCallback(
    (p: Proposal, kind: "confirm" | "deny") => {
      setPending((prev) => prev.filter((x) => x.id !== p.id));
      setSelectedId((cur) => (cur === p.id ? null : cur));
      if (kind === "confirm") {
        setHandled((prev) => [
          { id: `done-${p.id}`, desk: p.desk, time: "now", summary: p.resolvedLabel },
          ...prev,
        ]);
        toast.success(p.resolvedLabel, {
          icon: <Check className="size-4 text-confirm" />,
        });
      } else {
        toast(`Denied — ${p.id} returned to ${DESKS[p.desk].label}`, {
          description: "The desk will revise and re-propose.",
        });
      }
    },
    [],
  );

  // Selecting a card opens it in the SuretyOS chat for full detail + confirm.
  const openInChat = React.useCallback(
    (p: Proposal) => {
      setSelectedId(p.id);
      chat.inspect(p, {
        onConfirm: () => resolve(p, "confirm"),
        onDeny: () => resolve(p, "deny"),
      });
    },
    [chat, resolve],
  );

  const confirmRenewals = React.useCallback(() => {
    setHandled((prev) => [
      {
        id: "done-renewals",
        desk: "renewals",
        time: "now",
        summary: `${RENEWAL_BATCH.prepared} clean renewals issued — ${RENEWAL_BATCH.cleanPremium} premium retained`,
      },
      ...prev,
    ]);
    toast.success(
      `${RENEWAL_BATCH.prepared} bonds renewed — ${RENEWAL_BATCH.cleanPremium} premium retained`,
      { icon: <Check className="size-4 text-confirm" /> },
    );
  }, []);

  const visible = pending.filter((p) => {
    if (deskFilter && p.desk !== deskFilter) return false;
    if (query.trim()) {
      const hay = (p.headline + " " + p.fields.map((f) => f.value).join(" ")).toLowerCase();
      if (!hay.includes(query.trim().toLowerCase())) return false;
    }
    return true;
  });

  const storedVisible = storedNew.filter((s) => {
    if (deskFilter && deskFilter !== "intake") return false;
    if (query.trim()) {
      const hay = `${s.principal} ${s.bondTypeName} ${s.obligee}`.toLowerCase();
      if (!hay.includes(query.trim().toLowerCase())) return false;
    }
    return true;
  });

  const showRenewalBanner =
    !query.trim() && (!deskFilter || deskFilter === "renewals");
  const deskMeta = deskFilter ? DESKS[deskFilter as keyof typeof DESKS] : null;
  const DeskIcon = deskMeta?.icon;
  const handledVisible = deskFilter ? handled.filter((h) => h.desk === deskFilter) : handled;

  const stats = [
    { label: "Bonds issued today", value: TODAY.bondsIssued },
    { label: "Premium issued", value: TODAY.premiumIssued, mono: true },
    { label: "Active book", value: AGENCY.activeBonds.toLocaleString(), mono: true },
  ];

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8">
        {/* Greeting */}
        <header>
          <p className="text-[0.8125rem] font-medium text-muted-foreground">
            {mounted
              ? new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })
              : " "}
          </p>
          <h1 className="mt-1 text-balance font-serif text-[1.875rem] font-medium leading-tight tracking-[-0.01em] text-foreground">
            Today, SuretyOS handled{" "}
            <span className="text-confirm">{handled.length} actions</span> and needs
            you on{" "}
            <span className="text-foreground">{pending.length + storedNew.length}</span>.
          </h1>
          <p className="mt-2 text-[0.9375rem] text-muted-foreground">
            Good morning, {CURRENT_USER.name.split(" ")[0]}. Review what the desks
            prepared — you approve, you don&apos;t type.{" "}
            <InfoTip className="relative top-px align-middle">
              The Operator Console is your work feed: SuretyOS has already done the work
              and asks you to confirm. Each desk in the sidebar — Intake, Submission,
              Drafting, Renewals, Compliance, Client, Books — is a facet of the agent.
              Click one to focus on its queue.
            </InfoTip>
          </p>

          {/* Today stats */}
          <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-y border-border py-3.5">
            {stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2">
                <dt className="text-[0.8125rem] text-muted-foreground">{s.label}</dt>
                <dd
                  className={`text-[0.9375rem] font-semibold text-foreground ${
                    s.mono ? "font-mono tabular-nums" : "tabular-nums"
                  }`}
                >
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Search */}
        <div className="relative mt-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search proposals, principals, bonds…"
            className="h-10 bg-card pl-9"
            aria-label="Search the work feed"
          />
        </div>

        {/* Desk header when a desk is selected */}
        {deskMeta && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
              {DeskIcon && <DeskIcon className="size-[1.1rem]" />}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[0.9375rem] font-semibold text-foreground">
                {deskMeta.label} desk
              </h2>
              <p className="text-pretty text-[0.8125rem] text-muted-foreground">{deskMeta.role}</p>
            </div>
            <Link href="/" className="shrink-0 text-[0.8125rem] font-medium text-confirm hover:underline">
              Clear
            </Link>
          </div>
        )}

        {/* Already handled (filtered to the desk when one is selected) */}
        <div className="mt-4">
          <AlreadyHandledStrip
            key={deskFilter ?? "all"}
            items={handledVisible}
            defaultOpen={!!deskFilter}
          />
        </div>

        {showRenewalBanner && (
          <div className="mt-4">
            <RenewalBanner onConfirmClean={confirmRenewals} />
          </div>
        )}

        {/* Feed */}
        <div className="mt-4 space-y-4">
          <AnimatePresence mode="popLayout">
            {storedVisible.map((s) => (
              <motion.div
                key={s.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96, y: -8, filter: "blur(2px)" }
                }
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProposalCard
                  proposal={storedToProposal(s)}
                  selected={false}
                  onSelect={() => {}}
                  onConfirm={() => confirmStored(s)}
                  onDeny={() => dismissStored(s)}
                />
              </motion.div>
            ))}
            {visible.map((p) => (
              <motion.div
                key={p.id}
                layout={!reduce}
                initial={false}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96, y: -8, filter: "blur(2px)" }
                }
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProposalCard
                  proposal={p}
                  selected={selectedId === p.id}
                  onSelect={() => openInChat(p)}
                  onConfirm={() => resolve(p, "confirm")}
                  onDeny={() => resolve(p, "deny")}
                />
              </motion.div>
            ))}
          </AnimatePresence>

          {visible.length === 0 && storedVisible.length === 0 && (
            <FeedEmpty filtered={!!deskFilter || !!query.trim()} />
          )}
        </div>

        <div className="h-8" />
      </div>
    </div>
  );
}

function FeedEmpty({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-surface-sunken px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-confirm-subtle text-confirm">
        {filtered ? (
          <Inbox className="size-6" />
        ) : (
          <Check className="size-6" strokeWidth={2.5} />
        )}
      </span>
      <h3 className="mt-4 font-serif text-lg text-foreground">
        {filtered ? "Nothing here right now" : "You're all caught up"}
      </h3>
      <p className="mt-1 max-w-xs text-pretty text-[0.875rem] text-muted-foreground">
        {filtered
          ? "No open proposals match this view. SuretyOS will surface new work here as it arrives."
          : "Every proposal is confirmed. The desks keep working — new items land here the moment they need you."}
      </p>
    </div>
  );
}
