"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  GripVertical,
  Settings2,
  Eye,
  Share2,
  Copy,
  Check,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { IntakeField, FieldType, FormPage } from "@/lib/playbooks";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { FormWizard } from "@/components/app/intake/form-wizard";

const TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "currency", label: "Currency" },
  { value: "date", label: "Date" },
  { value: "email", label: "Email" },
  { value: "select", label: "Dropdown" },
  { value: "entity", label: "Entity" },
];

let fid = 0;
const nfId = () => `nf-${++fid}`;
let pid = 0;
const npId = () => `np-${++pid}`;

export function IntakeFormBuilder({
  bondTypeId,
  formName,
  initialPages,
  initialFields,
}: {
  bondTypeId: string;
  formName: string;
  initialPages: FormPage[];
  initialFields: IntakeField[];
}) {
  const [pages, setPages] = React.useState<FormPage[]>(
    initialPages.length ? initialPages : [{ id: "pg0", title: "Details" }],
  );
  const [fields, setFields] = React.useState<IntakeField[]>(initialFields);
  const [preview, setPreview] = React.useState(false);
  const [share, setShare] = React.useState(false);

  const update = (id: string, patch: Partial<IntakeField>) =>
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const remove = (id: string) => setFields((prev) => prev.filter((f) => f.id !== id));
  const addField = (page: number) =>
    setFields((prev) => [...prev, { id: nfId(), label: "New field", type: "text", required: false, page }]);
  const addPage = () =>
    setPages((prev) => [...prev, { id: npId(), title: `Page ${prev.length + 1}` }]);
  const renamePage = (id: string, title: string) =>
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, title } : p)));

  const otherFields = fields.map((f) => f.label);

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[0.9375rem] font-semibold text-foreground">{formName}</h3>
          <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
            {pages.length} page{pages.length === 1 ? "" : "s"} · {fields.length} fields ·{" "}
            {fields.filter((f) => f.required).length} required
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 px-3" onClick={() => setPreview(true)}>
            <Eye className="size-4" />
            Preview
          </Button>
          <Button size="sm" className="gap-1.5 px-3" onClick={() => setShare(true)}>
            <Share2 className="size-4" />
            Share
          </Button>
        </div>
      </div>

      {/* Pages */}
      <div className="space-y-5">
        {pages.map((page, pageIndex) => (
          <div key={page.id} className="rounded-xl border border-border bg-card/40 p-3.5">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-md bg-secondary text-[0.75rem] font-semibold text-secondary-foreground">
                {pageIndex + 1}
              </span>
              <Input
                value={page.title}
                onChange={(e) => renamePage(page.id, e.target.value)}
                className="h-8 max-w-xs border-transparent bg-transparent px-1.5 text-[0.9375rem] font-semibold hover:border-border focus-visible:border-border"
                aria-label="Page title"
              />
            </div>

            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {fields
                  .filter((f) => (f.page ?? 0) === pageIndex)
                  .map((f) => (
                    <motion.div
                      key={f.id}
                      layout
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                    >
                      <FieldRow
                        field={f}
                        pages={pages}
                        otherFields={otherFields.filter((l) => l !== f.label)}
                        onUpdate={(patch) => update(f.id, patch)}
                        onRemove={() => remove(f.id)}
                      />
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => addField(pageIndex)}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-1.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:border-confirm hover:text-confirm"
            >
              <Plus className="size-3.5" />
              Add field
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addPage}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:border-confirm hover:text-confirm"
      >
        <Layers className="size-4" />
        Add page
      </button>

      {/* Preview dialog */}
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader className="sr-only">
            <DialogTitle>Form preview</DialogTitle>
          </DialogHeader>
          <div className="mb-1 flex items-center gap-1.5 text-[0.75rem] font-medium text-muted-foreground">
            <Eye className="size-3.5" />
            Preview — exactly what your client sees
          </div>
          <FormWizard
            title={formName}
            subtitle="Complete this request and we'll prepare your bond."
            agencyName="Keystone Surety Partners"
            pages={pages}
            fields={fields}
            onSubmit={() => toast.success("Preview submitted — this is how a client request arrives.")}
          />
        </DialogContent>
      </Dialog>

      {/* Share dialog */}
      <ShareDialog open={share} onOpenChange={setShare} bondTypeId={bondTypeId} pages={pages.length} />
    </div>
  );
}

function FieldRow({
  field,
  pages,
  otherFields,
  onUpdate,
  onRemove,
}: {
  field: IntakeField;
  pages: FormPage[];
  otherFields: string[];
  onUpdate: (patch: Partial<IntakeField>) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const numeric = field.type === "currency" || field.type === "number";

  return (
    <div className="rounded-lg border border-border bg-card shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-2 p-2.5">
        <GripVertical className="size-4 shrink-0 text-muted-foreground/50" />
        <Input
          value={field.label}
          onChange={(e) => onUpdate({ label: e.target.value })}
          className="h-9 flex-1"
          aria-label="Field label"
        />
        <Select value={field.type} onValueChange={(v) => v && onUpdate({ type: v as FieldType })}>
          <SelectTrigger className="h-9 w-[7.5rem] shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className="flex shrink-0 items-center gap-1.5 px-1">
          <Switch
            checked={field.required}
            onCheckedChange={(v) => onUpdate({ required: v })}
            aria-label="Required"
          />
          <span className="hidden text-[0.75rem] text-muted-foreground lg:inline">Required</span>
        </label>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Field settings"
          aria-expanded={open}
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            (field.rule || open) && "text-confirm",
          )}
        >
          <Settings2 className="size-4" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove field"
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
            <div className="grid gap-3 border-t border-border p-3 sm:grid-cols-2">
              <Mini label="Placeholder">
                <Input
                  value={field.placeholder ?? ""}
                  onChange={(e) => onUpdate({ placeholder: e.target.value })}
                  className="h-8"
                />
              </Mini>
              <Mini label="Page">
                <Select
                  value={String(field.page ?? 0)}
                  onValueChange={(v) => v && onUpdate({ page: Number(v) })}
                >
                  <SelectTrigger className="h-8 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pages.map((p, i) => (
                      <SelectItem key={p.id} value={String(i)}>
                        {i + 1}. {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Mini>
              <Mini label="Help text" full>
                <Input
                  value={field.help ?? ""}
                  onChange={(e) => onUpdate({ help: e.target.value })}
                  className="h-8"
                  placeholder="Shown under the label"
                />
              </Mini>

              {field.type === "select" && (
                <Mini label="Options (comma separated)" full>
                  <Input
                    value={(field.options ?? []).join(", ")}
                    onChange={(e) =>
                      onUpdate({ options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
                    }
                    className="h-8"
                    placeholder="Individual, Company"
                  />
                </Mini>
              )}

              {numeric && (
                <>
                  <Mini label="Min value">
                    <Input
                      value={field.validation?.min ?? ""}
                      onChange={(e) => onUpdate({ validation: { ...field.validation, min: e.target.value } })}
                      className="h-8"
                      placeholder="$0"
                    />
                  </Mini>
                  <Mini label="Max value">
                    <Input
                      value={field.validation?.max ?? ""}
                      onChange={(e) => onUpdate({ validation: { ...field.validation, max: e.target.value } })}
                      className="h-8"
                      placeholder="$5,000,000"
                    />
                  </Mini>
                </>
              )}

              {/* Conditional rule */}
              <div className="sm:col-span-2">
                <label className="flex items-center gap-2">
                  <Switch
                    checked={!!field.rule}
                    onCheckedChange={(on) =>
                      onUpdate({ rule: on ? { showIfLabel: otherFields[0] ?? "", equals: "" } : undefined })
                    }
                    aria-label="Conditional"
                  />
                  <span className="text-[0.8125rem] font-medium text-foreground">
                    Show only conditionally
                  </span>
                </label>
                {field.rule && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-surface-sunken p-2.5 text-[0.8125rem]">
                    <span className="text-muted-foreground">Show if</span>
                    <Select
                      value={field.rule.showIfLabel}
                      onValueChange={(v) => v && onUpdate({ rule: { ...field.rule!, showIfLabel: v } })}
                    >
                      <SelectTrigger className="h-8 w-auto min-w-[8rem]">
                        <SelectValue placeholder="field" />
                      </SelectTrigger>
                      <SelectContent>
                        {otherFields.map((l) => (
                          <SelectItem key={l} value={l}>
                            {l}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <span className="text-muted-foreground">is</span>
                    <Input
                      value={field.rule.equals}
                      onChange={(e) => onUpdate({ rule: { ...field.rule!, equals: e.target.value } })}
                      className="h-8 w-32"
                      placeholder="value"
                    />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Mini({
  label,
  children,
  full = false,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={cn("space-y-1", full && "sm:col-span-2")}>
      <span className="text-[0.6875rem] font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

function ShareDialog({
  open,
  onOpenChange,
  bondTypeId,
  pages,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  bondTypeId: string;
  pages: number;
}) {
  const [copied, setCopied] = React.useState(false);
  const path = `/intake/${bondTypeId}`;
  const url = `keystonesurety.suretyos.app${path}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${url}`);
    } catch {
      /* clipboard may be blocked */
    }
    setCopied(true);
    toast.success("Link copied");
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this intake form</DialogTitle>
          <DialogDescription>
            Send the link to a client or paralegal. Their {pages}-page submission lands
            in Submissions and starts the workflow.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-surface-sunken p-1.5 pl-3">
          <span className="min-w-0 flex-1 truncate font-mono text-[0.8125rem] text-foreground">
            {url}
          </span>
          <Button size="sm" onClick={copy} className="shrink-0 gap-1.5 px-3">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <div className="flex items-center justify-between">
          <a
            href={path}
            target="_blank"
            rel="noreferrer"
            className="text-[0.8125rem] font-medium text-confirm hover:underline"
          >
            Open the live form ↗
          </a>
          <span className="text-[0.75rem] text-muted-foreground">Anyone with the link can submit</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
