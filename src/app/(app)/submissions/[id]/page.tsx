"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  SquareKanban,
  LayoutGrid,
  Activity as ActivityIcon,
  Files,
  Mail,
  FileText,
  FileType2,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  Sparkles,
  User,
  Cog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getSubmission, type Submission, type SubStage } from "@/lib/submissions";
import { getStoredSubmission, storedToSubmission } from "@/lib/submission-store";

const STAGE_CHIP: Record<SubStage, string> = {
  New: "bg-info-subtle text-info-ink",
  "In review": "bg-warning-subtle text-warning-ink",
  Submitted: "bg-secondary text-secondary-foreground",
  Approved: "bg-confirm-subtle text-confirm",
  Issued: "bg-confirm-subtle text-confirm",
};

export default function SubmissionDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const [tab, setTab] = React.useState("overview");
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const storedRec = mounted ? getStoredSubmission(id) : undefined;
  const sub = storedRec ? storedToSubmission(storedRec) : getSubmission(id);

  if (!sub) {
    if (!mounted) return null;
    return (
      <div className="flex h-full flex-col">
        <PageHeader icon={SquareKanban} title="Submission" crumbs={[{ label: "Submissions", href: "/submissions" }]} />
        <div className="flex flex-1 items-center justify-center p-6 text-[0.9375rem] text-muted-foreground">
          Submission not found.
        </div>
      </div>
    );
  }

  const tabs = [
    { value: "overview", label: "Overview", icon: LayoutGrid },
    { value: "activity", label: `Activity`, icon: ActivityIcon, count: sub.activity.length },
    { value: "documents", label: "Documents", icon: Files, count: sub.documents.length },
    { value: "comms", label: "Communications", icon: Mail, count: sub.communications.length },
  ];

  const summary = [
    { label: "Obligee", value: sub.obligee },
    { label: "Penal sum", value: sub.penalSum, mono: true },
    { label: "Premium", value: sub.premium, mono: true },
    { label: "Source", value: sub.source },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={SquareKanban}
        title={sub.principal}
        crumbs={[{ label: "Submissions", href: "/submissions" }]}
      >
        <span className={cn("hidden rounded-full px-2.5 py-1 text-[0.6875rem] font-medium sm:inline", STAGE_CHIP[sub.stage])}>
          {sub.stage}
        </span>
        <span className="hidden font-mono text-[0.75rem] tabular-nums text-muted-foreground md:inline">
          {sub.id}
        </span>
      </PageHeader>

      <Tabs value={tab} onValueChange={(v) => setTab(v as string)} className="flex min-h-0 flex-1 flex-col gap-0">
        {/* Summary */}
        <div className="border-b border-border px-5 pt-4 sm:px-8">
          <div className="flex flex-wrap items-baseline gap-x-7 gap-y-2 pb-3.5">
            <div>
              <div className="text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                {sub.bondTypeName}
              </div>
              <div className="font-mono text-xl font-semibold tabular-nums text-foreground">
                {sub.penalSum}
              </div>
            </div>
            {summary.map((s) => (
              <div key={s.label}>
                <div className="text-[0.6875rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                  {s.label}
                </div>
                <div className={cn("text-[0.875rem] font-medium text-foreground", s.mono && "font-mono tabular-nums")}>
                  {s.value}
                </div>
              </div>
            ))}
          </div>

          <TabsList variant="line" className="h-11 gap-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <TabsTrigger key={t.value} value={t.value} className="gap-1.5 px-3">
                  <Icon className="size-4" />
                  {t.label}
                  {t.count !== undefined && (
                    <span className="ml-0.5 font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                      {t.count}
                    </span>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-5 py-7 sm:px-8">
            <TabsContent value="overview" keepMounted>
              <Overview sub={sub} />
            </TabsContent>
            <TabsContent value="activity" keepMounted>
              <ActivityLog sub={sub} />
            </TabsContent>
            <TabsContent value="documents" keepMounted>
              <Documents sub={sub} />
            </TabsContent>
            <TabsContent value="comms" keepMounted>
              <Comms sub={sub} />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

function Overview({ sub }: { sub: Submission }) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
          Submitted values
        </h3>
        <dl className="overflow-hidden rounded-xl border border-border">
          {sub.fields.map((f, i) => (
            <div
              key={f.label}
              className={cn("flex items-baseline justify-between gap-4 px-3.5 py-2.5", i % 2 === 1 && "bg-surface-sunken")}
            >
              <dt className="shrink-0 text-[0.8125rem] text-muted-foreground">{f.label}</dt>
              <dd className={cn("min-w-0 truncate text-right text-[0.875rem] font-medium text-foreground", f.mono && "font-mono tabular-nums")}>
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface-sunken px-4 py-3">
        <p className="flex-1 text-[0.8125rem] text-muted-foreground">
          Submitted by{" "}
          <span className="font-medium text-foreground">{sub.submittedBy}</span> via{" "}
          {sub.source.toLowerCase()} · {sub.submittedAt}
        </p>
        <Link
          href={`/bond-types/${sub.bondTypeId}`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 px-3")}
        >
          View bond type
          <ArrowRight className="size-3.5" />
        </Link>
      </section>
    </div>
  );
}

const KIND_ICON = { agent: Sparkles, human: User, system: Cog } as const;
const KIND_COLOR = { agent: "text-confirm", human: "text-navy", system: "text-muted-foreground" } as const;

function ActivityLog({ sub }: { sub: Submission }) {
  return (
    <ol className="relative space-y-4 pl-5">
      <span className="absolute left-[5px] top-1.5 bottom-1.5 w-px bg-border" aria-hidden />
      {sub.activity.map((a, i) => {
        const Icon = KIND_ICON[a.kind];
        return (
          <li key={i} className="relative">
            <span className="absolute -left-5 top-0.5 flex size-3 items-center justify-center rounded-full bg-background ring-2 ring-background">
              <span className={cn("flex size-3 items-center justify-center rounded-full bg-card ring-1 ring-border")}>
                <Icon className={cn("size-2", KIND_COLOR[a.kind])} />
              </span>
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-[0.875rem] font-medium text-foreground">{a.actor}</span>
              <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">{a.time}</span>
            </div>
            <p className="text-[0.875rem] text-muted-foreground">{a.action}</p>
          </li>
        );
      })}
    </ol>
  );
}

function Documents({ sub }: { sub: Submission }) {
  const STATUS = {
    Generated: "bg-info-subtle text-info-ink",
    Pending: "bg-warning-subtle text-warning-ink",
    Signed: "bg-confirm-subtle text-confirm",
    Sent: "bg-confirm-subtle text-confirm",
  } as const;
  return (
    <div className="space-y-2.5">
      {sub.documents.map((d) => {
        const isPdf = d.format === ".pdf";
        return (
          <div key={d.id} className="flex items-center gap-3.5 rounded-xl border border-border bg-card p-3.5 shadow-[var(--shadow-card)]">
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", isPdf ? "bg-danger-subtle text-danger-ink" : "bg-info-subtle text-info-ink")}>
              {isPdf ? <FileType2 className="size-5" /> : <FileText className="size-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[0.9375rem] font-semibold text-foreground">{d.name}</div>
              <div className="text-[0.8125rem] text-muted-foreground">
                <span className="font-mono uppercase">{d.format}</span> · {d.kind} · {d.updated}
              </div>
            </div>
            <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[0.6875rem] font-medium", STATUS[d.status])}>
              {d.status}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Comms({ sub }: { sub: Submission }) {
  if (sub.communications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface-sunken px-6 py-12 text-center">
        <Mail className="mx-auto size-6 text-muted-foreground" />
        <p className="mt-3 text-[0.875rem] text-muted-foreground">
          No client communications yet on this submission.
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {sub.communications.map((c, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2">
            <span className={cn("flex size-7 items-center justify-center rounded-full", c.direction === "out" ? "bg-confirm-subtle text-confirm" : "bg-info-subtle text-info-ink")}>
              {c.direction === "out" ? <ArrowUpRight className="size-3.5" /> : <ArrowDownLeft className="size-3.5" />}
            </span>
            <span className="text-[0.875rem] font-medium text-foreground">
              {c.direction === "out" ? "To" : "From"} {c.party}
            </span>
            <span className="ml-auto font-mono text-[0.6875rem] tabular-nums text-muted-foreground">{c.time}</span>
          </div>
          <p className="mt-2.5 text-[0.875rem] font-semibold text-foreground">{c.subject}</p>
          <p className="mt-1 text-pretty text-[0.875rem] leading-snug text-muted-foreground">{c.preview}</p>
        </div>
      ))}
    </div>
  );
}
