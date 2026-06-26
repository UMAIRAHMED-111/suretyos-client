"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  ArrowUp,
  Plus,
  Upload,
  Database,
  Mail,
  FileText,
  X,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { QUICK_ACTIONS } from "@/lib/chat-data";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

function MenuHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
      {children}
    </div>
  );
}

const SCOPES = ["All desks", "Intake", "Submission", "Renewals", "Compliance", "Books"];

export function ChatComposer({
  onSend,
  showQuickActions = false,
  placeholder = "Ask SuretyOS, or give it an instruction…",
  autoFocus = false,
}: {
  onSend: (text: string, attachments?: string[]) => void;
  showQuickActions?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [value, setValue] = React.useState("");
  const [attachments, setAttachments] = React.useState<string[]>([]);
  const [scope, setScope] = React.useState(SCOPES[0]);
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const submit = () => {
    const t = value.trim();
    if (!t && attachments.length === 0) return;
    onSend(t, attachments.length ? attachments : undefined);
    setValue("");
    setAttachments([]);
    requestAnimationFrame(() => ref.current?.focus());
  };

  const onPickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const names = Array.from(e.target.files ?? []).map((f) => f.name);
    if (names.length) setAttachments((prev) => [...prev, ...names]);
    e.target.value = "";
  };

  return (
    <div className="space-y-2.5">
      {showQuickActions && (
        <div className="flex flex-wrap gap-1.5">
          {QUICK_ACTIONS.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.label}
                type="button"
                onClick={() => onSend(a.prompt)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 text-[0.8125rem] font-medium text-foreground/80 transition-colors hover:border-confirm/40 hover:bg-confirm-subtle hover:text-foreground"
              >
                <Icon className="size-3.5 text-muted-foreground" />
                {a.label}
              </button>
            );
          })}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept=".doc,.docx,.pdf,.png,.jpg,.jpeg,.eml"
        multiple
        className="hidden"
        onChange={onPickFiles}
      />

      <div className="rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-card)] transition-colors focus-within:border-confirm/50 focus-within:ring-2 focus-within:ring-ring/30">
        {/* Attachment chips */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-1.5 pb-1.5 pt-1">
            {attachments.map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="inline-flex max-w-[14rem] items-center gap-1.5 rounded-md border border-border bg-surface-sunken py-1 pl-2 pr-1 text-[0.75rem]"
              >
                <FileText className="size-3.5 shrink-0 text-info-ink" />
                <span className="truncate text-foreground">{name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => setAttachments((prev) => prev.filter((_, j) => j !== i))}
                  className="inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <textarea
          ref={ref}
          rows={1}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={placeholder}
          aria-label="Message SuretyOS"
          className="max-h-40 w-full resize-none bg-transparent px-2.5 py-2 text-[0.9375rem] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground [field-sizing:content]"
        />

        {/* Controls */}
        <div className="flex items-center gap-1.5 pl-0.5">
          {/* Attach */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Add attachment"
                  className="inline-flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <Plus className="size-4" />
                </button>
              }
            />
            <DropdownMenuContent align="start" className="w-60">
              <MenuHeading>Add to the conversation</MenuHeading>
              <DropdownMenuItem onClick={() => fileRef.current?.click()}>
                <Upload className="size-4 text-muted-foreground" />
                Upload document
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  toast("Connect Applied Epic in Integrations to pull documents.")
                }
              >
                <Database className="size-4 text-muted-foreground" />
                From Applied Epic
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => toast("Connect Gmail in Integrations to attach email.")}
              >
                <Mail className="size-4 text-muted-foreground" />
                From Gmail
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Scope */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-2.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <SlidersHorizontal className="size-3.5" />
                  {scope}
                  <ChevronDown className="size-3.5" />
                </button>
              }
            />
            <DropdownMenuContent align="start" className="w-44">
              <MenuHeading>Scope</MenuHeading>
              {SCOPES.map((s) => (
                <DropdownMenuItem key={s} onClick={() => setScope(s)}>
                  {s}
                  {s === scope && <span className="ml-auto text-confirm">✓</span>}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={submit}
            disabled={!value.trim() && attachments.length === 0}
            aria-label="Send message"
            className={cn(
              "ml-auto inline-flex size-8 items-center justify-center rounded-full transition-all",
              value.trim() || attachments.length
                ? "bg-confirm text-confirm-foreground hover:bg-confirm-hover"
                : "bg-muted text-muted-foreground",
            )}
          >
            <ArrowUp className="size-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
      <p className="px-1 text-[0.6875rem] text-muted-foreground">
        SuretyOS proposes. You confirm.
      </p>
    </div>
  );
}
