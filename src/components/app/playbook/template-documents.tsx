"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import {
  FileText,
  Upload,
  ChevronDown,
  ArrowRight,
  Trash2,
  FileType2,
  Code2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { TemplateDoc } from "@/lib/playbooks";
import { Button, buttonVariants } from "@/components/ui/button";

let tcount = 0;

export function TemplateDocuments({
  bondTypeId,
  initialTemplates,
}: {
  bondTypeId: string;
  initialTemplates: TemplateDoc[];
}) {
  const [templates, setTemplates] = React.useState<TemplateDoc[]>(initialTemplates);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const added: TemplateDoc[] = files.map((f) => {
      const isPdf = f.name.toLowerCase().endsWith(".pdf");
      const base = f.name.replace(/\.(docx?|pdf)$/i, "");
      return {
        id: `up-${++tcount}`,
        name: base,
        kind: "Bond form",
        format: isPdf ? ".pdf" : ".docx",
        updated: "Just now",
        body: "Paste or write the document here, using {{tokens}} for the values that should fill automatically.",
        fields: [],
      };
    });
    setTemplates((prev) => [...added, ...prev]);
    toast.success(`${files.length} template${files.length > 1 ? "s" : ""} uploaded`, {
      description: "Map its merge fields so the workflow can fill it.",
    });
    e.target.value = "";
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-xl">
          <h3 className="text-[0.9375rem] font-semibold text-foreground">
            Document templates
          </h3>
          <p className="mt-1 text-[0.875rem] leading-snug text-muted-foreground">
            The Word & PDF packages this bond type fills. When the workflow hits a{" "}
            <span className="font-medium text-foreground">Fill document</span> step, it
            merges these tokens from the intake form and the system.
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".doc,.docx,.pdf"
          multiple
          className="hidden"
          onChange={onUpload}
        />
        <Button size="sm" className="gap-1.5 px-3" onClick={() => fileRef.current?.click()}>
          <Upload className="size-4" />
          Upload template
        </Button>
      </div>

      <div className="space-y-2.5">
        <AnimatePresence initial={false}>
          {templates.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <TemplateCard
                template={t}
                bondTypeId={bondTypeId}
                onRemove={() => setTemplates((prev) => prev.filter((x) => x.id !== t.id))}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TemplateCard({
  template,
  bondTypeId,
  onRemove,
}: {
  template: TemplateDoc;
  bondTypeId: string;
  onRemove: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const isPdf = template.format === ".pdf";

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-3.5 p-3.5">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            isPdf ? "bg-danger-subtle text-danger-ink" : "bg-info-subtle text-info-ink",
          )}
        >
          {isPdf ? <FileType2 className="size-5" /> : <FileText className="size-5" />}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-[0.9375rem] font-semibold text-foreground">
              {template.name}
            </span>
            <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[0.6875rem] font-medium text-secondary-foreground">
              {template.kind}
            </span>
          </div>
          <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
            <span className="font-mono uppercase">{template.format}</span> ·{" "}
            {template.fields.length} merge field{template.fields.length === 1 ? "" : "s"} ·
            updated {template.updated}
          </p>
        </div>

        <Link
          href={`/bond-types/${bondTypeId}/documents/${template.id}`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 px-3")}
        >
          <Code2 className="size-4" />
          Open
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Field mapping"
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          Fields
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove template"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-danger-subtle hover:text-danger-ink"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border px-3.5 py-3">
              {template.fields.length === 0 ? (
                <p className="py-1 text-[0.8125rem] text-muted-foreground">
                  No merge fields mapped yet. Map tokens like{" "}
                  <code className="rounded bg-surface-sunken px-1 py-0.5 font-mono text-[0.75rem]">
                    {"{{principal}}"}
                  </code>{" "}
                  to intake-form fields.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {template.fields.map((f) => (
                    <li
                      key={f.token}
                      className="flex flex-wrap items-center gap-2 text-[0.8125rem]"
                    >
                      <code className="rounded bg-surface-sunken px-1.5 py-0.5 font-mono text-[0.75rem] text-foreground">
                        {f.token}
                      </code>
                      <ArrowRight className="size-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">{f.source}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
