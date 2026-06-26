"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Sparkles,
  Check,
  Code2,
  FileText,
  CircleCheck,
  CircleAlert,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { type TemplateDoc, getSources } from "@/lib/playbooks";
import { useChat } from "@/components/app/chat/chat-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NONE = "__none__";
const TOKEN_RE = /\{\{[^}]+\}\}/g;

export function TemplateEditor({
  bondTypeId,
  template,
}: {
  bondTypeId: string;
  template: TemplateDoc;
}) {
  const [body, setBody] = React.useState(template.body);
  const [mapping, setMapping] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(template.fields.map((f) => [f.token, f.source])),
  );
  const [editBody, setEditBody] = React.useState(false);
  const [selected, setSelected] = React.useState<string | null>(null);

  const sourceGroups = React.useMemo(() => getSources(bondTypeId), [bondTypeId]);
  const flatSources = React.useMemo(
    () => sourceGroups.flatMap((g) => g.options),
    [sourceGroups],
  );

  // Tokens present in the document, in order, de-duplicated.
  const tokens = React.useMemo(() => {
    const found = body.match(TOKEN_RE) ?? [];
    return Array.from(new Set(found));
  }, [body]);

  const mapped = tokens.filter((t) => mapping[t]).length;

  const setSource = (token: string, source: string) =>
    setMapping((m) => ({ ...m, [token]: source }));

  const autoMap = () => {
    let count = 0;
    setMapping((m) => {
      const { next, count: c } = computeAutoMap(tokens, m, flatSources);
      count = c;
      return next;
    });
    window.setTimeout(
      () =>
        toast.success(
          count ? `SuretyOS mapped ${count} field${count === 1 ? "" : "s"}` : "Everything's already mapped",
          { icon: <Sparkles className="size-4 text-confirm" /> },
        ),
      0,
    );
  };

  // --- Chat bridge: let "map {{x}} to Y" in the chat actually mutate this editor ---
  const { registerCommandHandler } = useChat();
  const interpretRef = React.useRef<((text: string) => ReturnType<typeof interpretCommand>) | undefined>(undefined);
  interpretRef.current = (text) =>
    interpretCommand(text, {
      tokens,
      mapping,
      flatSources,
      apply: (token, source) => setSource(token, source),
      runAutoMap: () => {
        let c = 0;
        setMapping((m) => {
          const r = computeAutoMap(tokens, m, flatSources);
          c = r.count;
          return r.next;
        });
        return c;
      },
    });

  React.useEffect(() => {
    registerCommandHandler((text) => interpretRef.current?.(text) ?? null);
    return () => registerCommandHandler(null);
  }, [registerCommandHandler]);

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-info-subtle text-info-ink">
            <FileText className="size-[1.05rem]" />
          </span>
          <div>
            <div className="text-[0.875rem] font-semibold text-foreground">{template.name}</div>
            <div className="text-[0.75rem] text-muted-foreground">
              <span className="font-mono uppercase">{template.format}</span> ·{" "}
              <span className={cn(mapped === tokens.length ? "text-confirm" : "text-warning-ink")}>
                {mapped}/{tokens.length} fields mapped
              </span>
            </div>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 px-3" onClick={() => setEditBody((v) => !v)}>
            <Code2 className="size-4" />
            {editBody ? "Done editing" : "Edit document"}
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 px-3 text-confirm" onClick={autoMap}>
            <Wand2 className="size-4" />
            Auto-map
          </Button>
          <Button
            size="sm"
            className="gap-1.5 px-3"
            onClick={() => toast.success("Template saved", { icon: <Check className="size-4 text-confirm" /> })}
          >
            <Check className="size-4" />
            Save
          </Button>
        </div>
      </div>

      {/* IDE split */}
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[1.5fr_1fr]">
        {/* Document */}
        <div className="min-h-0 overflow-y-auto border-b border-border bg-surface-sunken/40 p-5 sm:p-7 xl:border-b-0 xl:border-r">
          {editBody ? (
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-[28rem] w-full bg-card font-mono text-[0.8125rem] leading-relaxed"
              aria-label="Document body"
              spellCheck={false}
            />
          ) : (
            <div className="mx-auto max-w-prose rounded-xl border border-border bg-card p-7 shadow-[var(--shadow-card)]">
              <p className="mb-4 text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {template.kind}
              </p>
              <div className="whitespace-pre-wrap text-[0.9375rem] leading-relaxed text-foreground/90">
                {renderBody(body, mapping, selected, setSelected)}
              </div>
            </div>
          )}
        </div>

        {/* Mappings inspector */}
        <div className="flex min-h-0 flex-col">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <h3 className="text-[0.8125rem] font-semibold text-foreground">Merge fields</h3>
            <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
              {tokens.length} tokens
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {tokens.length === 0 && (
              <p className="px-1 py-6 text-center text-[0.8125rem] text-muted-foreground">
                No <code className="font-mono">{"{{tokens}}"}</code> in this document yet. Edit
                the document to add merge fields.
              </p>
            )}
            <div className="space-y-2">
              {tokens.map((t) => {
                const src = mapping[t] || "";
                const isMapped = !!src;
                const active = selected === t;
                return (
                  <div
                    key={t}
                    onMouseEnter={() => setSelected(t)}
                    className={cn(
                      "rounded-lg border p-2.5 transition-colors",
                      active ? "border-confirm/50 bg-confirm-subtle/40" : "border-border bg-card",
                    )}
                  >
                    <div className="mb-1.5 flex items-center gap-1.5">
                      {isMapped ? (
                        <CircleCheck className="size-3.5 text-confirm" />
                      ) : (
                        <CircleAlert className="size-3.5 text-warning-ink" />
                      )}
                      <code className="rounded bg-surface-sunken px-1.5 py-0.5 font-mono text-[0.75rem] text-foreground">
                        {t}
                      </code>
                    </div>
                    <Select
                      value={src || NONE}
                      onValueChange={(v) => setSource(t, v === NONE ? "" : v ?? "")}
                    >
                      <SelectTrigger className={cn("h-8 w-full text-[0.8125rem]", !isMapped && "border-warning/50")}>
                        <SelectValue placeholder="Map to…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NONE}>— Unmapped —</SelectItem>
                        {sourceGroups.map((g) => (
                          <React.Fragment key={g.group}>
                            <div className="px-2 pt-2 pb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                              {g.group}
                            </div>
                            {g.options.map((o) => (
                              <SelectItem key={o} value={o}>
                                {o}
                              </SelectItem>
                            ))}
                          </React.Fragment>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="border-t border-border bg-surface-sunken px-4 py-3">
            <p className="text-[0.75rem] leading-snug text-muted-foreground">
              Ask SuretyOS in the chat to map fields, draft clauses, or add tokens — or map
              them here. When the workflow fills this document, each token is replaced live.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderBody(
  body: string,
  mapping: Record<string, string>,
  selected: string | null,
  onSelect: (t: string) => void,
) {
  const parts = body.split(/(\{\{[^}]+\}\})/g);
  const isToken = (s: string) => /^\{\{[^}]+\}\}$/.test(s);
  return parts.map((part, i) => {
    if (!isToken(part)) return <span key={i}>{part}</span>;
    const isMapped = !!mapping[part];
    const active = selected === part;
    return (
      <button
        key={i}
        type="button"
        onClick={() => onSelect(part)}
        title={isMapped ? mapping[part] : "Unmapped"}
        className={cn(
          "mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[0.8125rem] transition-colors",
          isMapped
            ? "bg-confirm-subtle text-confirm hover:bg-confirm/20"
            : "bg-warning-subtle text-warning-ink hover:bg-warning/20",
          active && "ring-2 ring-confirm/50",
        )}
      >
        {part}
      </button>
    );
  });
}

function computeAutoMap(
  tokens: string[],
  mapping: Record<string, string>,
  flatSources: string[],
): { next: Record<string, string>; count: number } {
  const next = { ...mapping };
  let count = 0;
  for (const t of tokens) {
    if (next[t]) continue;
    const g = guessSource(t, flatSources);
    if (g) {
      next[t] = g;
      count++;
    }
  }
  return { next, count };
}

const norm = (s: string) =>
  s.replace(/[{}]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Resolve a loosely-typed token reference ("penal_sum", "{{penal sum}}") to a real token. */
function resolveToken(raw: string, tokens: string[]): string | null {
  const n = norm(raw);
  if (!n) return null;
  return (
    tokens.find((t) => norm(t) === n) ??
    tokens.find((t) => norm(t).includes(n) || n.includes(norm(t))) ??
    null
  );
}

/** Resolve a loosely-typed source label ("penal sum") to a real merge source. */
function resolveSource(raw: string, sources: string[]): string | null {
  const n = norm(raw);
  if (!n) return null;
  const words = n.split(" ").filter(Boolean);
  return (
    sources.find((s) => norm(s) === n) ??
    sources.find((s) => norm(s).includes(n)) ??
    sources.find((s) => words.length > 0 && words.every((w) => norm(s).includes(w))) ??
    null
  );
}

interface InterpretCtx {
  tokens: string[];
  mapping: Record<string, string>;
  flatSources: string[];
  apply: (token: string, source: string) => void;
  runAutoMap: () => number;
}

type InterpretResult = { text: string; steps?: { label: string; detail?: string }[] } | null;

/** Parse a chat instruction aimed at the open template and carry it out for real. */
function interpretCommand(text: string, ctx: InterpretCtx): InterpretResult {
  const t = text.trim();
  const low = t.toLowerCase();
  if (!/\b(map|set|point|assign|link|unmap|clear|unset)\b/.test(low)) return null;

  // Auto-map: "auto-map", "map everything", "map the rest", "map all fields"
  if (/auto[-\s]?map/.test(low) || /\bmap (all|everything|the rest|remaining)\b/.test(low)) {
    const count = ctx.runAutoMap();
    toast.success(count ? `Mapped ${count} field${count === 1 ? "" : "s"}` : "Everything's already mapped", {
      icon: <Sparkles className="size-4 text-confirm" />,
    });
    return {
      text: count
        ? `Done — I matched ${count} unmapped ${count === 1 ? "field" : "fields"} to the best intake source. Anything I got wrong, override it on the right.`
        : "Every token in this document is already mapped — nothing left to do.",
      steps: [{ label: "Scanned unmapped {{tokens}}" }, { label: "Matched against intake sources" }],
    };
  }

  // Find the token being addressed: an explicit {{token}}, else the word after the verb.
  const explicit = t.match(/\{\{[^}]+\}\}/);
  const tokenRaw =
    explicit?.[0] ??
    t.match(/\b(?:map|set|point|assign|link|unmap|clear|unset)\s+(?:the\s+)?([a-z0-9_ ]+?)\s+(?:to|->|=|as|with|onto)\b/i)?.[1] ??
    t.match(/\b(?:unmap|clear|unset)\s+(?:the\s+)?([a-z0-9_]+)/i)?.[1] ??
    null;
  if (!tokenRaw) return null;
  const token = resolveToken(tokenRaw, ctx.tokens);
  if (!token) {
    return {
      text: `I couldn't find a \`${tokenRaw.trim()}\` token in this document. The tokens here are: ${ctx.tokens.join(", ") || "none yet"}.`,
    };
  }

  // Unmap
  if (/\b(unmap|clear|unset)\b/.test(low)) {
    ctx.apply(token, "");
    toast.success(`Cleared mapping for ${token}`);
    return { text: `Cleared the mapping for \`${token}\` — it's unmapped now.`, steps: [{ label: `Unmapped ${token}` }] };
  }

  // Map to a source: text after "to/->/=/as"
  const targetRaw = t.match(/\b(?:to|->|=|as|with|onto)\s+(.+)$/i)?.[1]?.replace(/[.!?"']+$/, "").trim();
  if (!targetRaw) {
    return { text: `Map \`${token}\` to what? Tell me a field, e.g. "map ${token} to Penal sum".` };
  }
  const source = resolveSource(targetRaw, ctx.flatSources);
  if (!source) {
    return {
      text: `I don't have a merge source matching "${targetRaw}". Available sources include: ${ctx.flatSources.slice(0, 8).join(", ")}…`,
    };
  }
  ctx.apply(token, source);
  toast.success(`Mapped ${token} → ${source}`, { icon: <Sparkles className="size-4 text-confirm" /> });
  return {
    text: `Mapped \`${token}\` → **${source}**. When the workflow fills this document, that token pulls from ${source}.`,
    steps: [{ label: "Resolved token & source" }, { label: `Set ${token} → ${source}` }],
  };
}

function guessSource(token: string, sources: string[]): string | null {
  const words = token
    .replace(/[{}]/g, "")
    .toLowerCase()
    .split(/[_\s]+/)
    .filter((w) => w.length > 1);
  for (const s of sources) {
    const sl = s.toLowerCase();
    if (words.length && words.every((w) => sl.includes(w))) return s;
  }
  for (const s of sources) {
    const sl = s.toLowerCase();
    if (words.some((w) => w.length > 2 && sl.includes(w))) return s;
  }
  return null;
}
