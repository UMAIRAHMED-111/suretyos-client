"use client";

import * as React from "react";
import { toast } from "sonner";
import { Pencil, Check, X, GitBranch, User, History } from "lucide-react";
import type { Sop } from "@/lib/playbooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function SopPanel({ sop }: { sop: Sop }) {
  const [editing, setEditing] = React.useState(false);
  const [title, setTitle] = React.useState(sop.title);
  const [body, setBody] = React.useState(sop.body);
  const [draftTitle, setDraftTitle] = React.useState(sop.title);
  const [draftBody, setDraftBody] = React.useState(sop.body);

  const start = () => {
    setDraftTitle(title);
    setDraftBody(body);
    setEditing(true);
  };
  const save = () => {
    setTitle(draftTitle.trim() || title);
    setBody(draftBody);
    setEditing(false);
    toast.success("SOP saved", { icon: <Check className="size-4 text-confirm" /> });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <article className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          {editing ? (
            <Input
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className="h-10 font-serif text-lg"
              aria-label="SOP title"
            />
          ) : (
            <h2 className="text-balance font-serif text-2xl font-medium tracking-[-0.01em] text-foreground">
              {title}
            </h2>
          )}
          {editing ? (
            <div className="flex shrink-0 gap-1.5">
              <Button size="sm" onClick={save} className="gap-1.5 px-3">
                <Check className="size-4" />
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setEditing(false)}
                className="gap-1.5"
              >
                <X className="size-4" />
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={start}
              className="shrink-0 gap-1.5 px-3"
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          )}
        </div>

        <p className="mt-2 text-pretty text-[0.9375rem] text-muted-foreground">
          {sop.summary}
        </p>

        <div className="mt-5">
          {editing ? (
            <Textarea
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              className="min-h-[26rem] font-sans text-[0.9375rem] leading-relaxed"
              aria-label="SOP body"
            />
          ) : (
            <div className="max-w-[68ch] space-y-3.5">
              {body.split("\n\n").map((para, i) => (
                <p
                  key={i}
                  className="text-pretty text-[0.9375rem] leading-relaxed text-foreground/90"
                >
                  {para}
                </p>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Meta sidebar */}
      <aside className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-[0.6875rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
            Procedure
          </h3>
          <dl className="mt-3 space-y-2.5 text-[0.8125rem]">
            <MetaRow icon={User} label="Owner" value={sop.owner} />
            <MetaRow icon={History} label="Updated" value={sop.updated} />
            <MetaRow icon={GitBranch} label="Version" value={sop.version} mono />
          </dl>
        </div>
        <div className="rounded-xl border border-border bg-surface-sunken p-4">
          <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
            This SOP is the human-readable companion to the{" "}
            <span className="font-medium text-foreground">Workflow</span> tab. The
            workflow is the executable version — when you change one, revise the other
            so they stay in step.
          </p>
        </div>
      </aside>
    </div>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: typeof User;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className={mono ? "font-mono tabular-nums text-foreground" : "text-foreground"}>
        {value}
      </dd>
    </div>
  );
}
