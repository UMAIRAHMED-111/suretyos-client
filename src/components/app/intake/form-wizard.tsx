"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Asterisk } from "lucide-react";
import { cn } from "@/lib/utils";
import type { IntakeField, FormPage } from "@/lib/playbooks";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Values = Record<string, string>;

export function FormWizard({
  title,
  subtitle,
  agencyName,
  pages,
  fields,
  onSubmit,
  submitLabel = "Submit request",
}: {
  title: string;
  subtitle?: string;
  agencyName?: string;
  pages: FormPage[];
  fields: IntakeField[];
  onSubmit?: (values: Values) => void;
  submitLabel?: string;
}) {
  const realPages = pages.length ? pages : [{ id: "pg0", title: "Details" }];
  const [page, setPage] = React.useState(0);
  const [values, setValues] = React.useState<Values>({});
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const reduce = useReducedMotion();

  const isVisible = React.useCallback(
    (f: IntakeField) => {
      if (!f.rule) return true;
      const ref = fields.find((x) => x.label === f.rule!.showIfLabel);
      if (!ref) return true;
      return (values[ref.id] ?? "") === f.rule.equals;
    },
    [fields, values],
  );

  const pageFields = fields.filter(
    (f) => (f.page ?? 0) === page && isVisible(f),
  );

  const validatePage = () => {
    const errs: Record<string, string> = {};
    for (const f of pageFields) {
      const v = (values[f.id] ?? "").trim();
      const e = validateField(f, v);
      if (e) errs[f.id] = e;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (!validatePage()) return;
    if (page < realPages.length - 1) setPage((p) => p + 1);
    else onSubmit?.(values);
  };

  const last = page === realPages.length - 1;
  const current = realPages[page];

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="mb-5">
        {agencyName && (
          <p className="text-[0.75rem] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {agencyName}
          </p>
        )}
        <h2 className="mt-1 text-balance font-serif text-2xl font-medium tracking-[-0.01em] text-foreground">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 text-pretty text-[0.9375rem] text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>

      {/* Progress */}
      {realPages.length > 1 && (
        <div className="mb-5">
          <div className="flex items-center gap-1.5">
            {realPages.map((p, i) => (
              <div key={p.id} className="flex flex-1 items-center gap-1.5">
                <div
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors",
                    i < page ? "bg-confirm" : i === page ? "bg-confirm/60" : "bg-surface-sunken",
                  )}
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-[0.8125rem] text-muted-foreground">
            Step <span className="font-medium text-foreground">{page + 1}</span> of{" "}
            {realPages.length} · {current.title}
          </p>
        </div>
      )}

      {/* Page */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.id}
          initial={reduce ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {realPages.length > 1 && current.description && (
            <p className="mb-4 text-[0.875rem] text-muted-foreground">
              {current.description}
            </p>
          )}
          <div className="space-y-4">
            {pageFields.map((f) => (
              <FieldInput
                key={f.id}
                field={f}
                value={values[f.id] ?? ""}
                error={errors[f.id]}
                onChange={(v) => {
                  setValues((prev) => ({ ...prev, [f.id]: v }));
                  if (errors[f.id]) setErrors((prev) => ({ ...prev, [f.id]: "" }));
                }}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <div className="mt-7 flex items-center justify-between gap-3">
        {page > 0 ? (
          <button
            type="button"
            onClick={() => setPage((p) => p - 1)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[0.875rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={next}
          className="inline-flex items-center gap-2 rounded-full bg-confirm px-5 py-2.5 text-[0.9375rem] font-semibold text-confirm-foreground shadow-[var(--shadow-pill)] transition-colors hover:bg-confirm-hover"
        >
          {last ? (
            <>
              <Check className="size-4" strokeWidth={2.5} />
              {submitLabel}
            </>
          ) : (
            <>
              Continue
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function FieldInput({
  field,
  value,
  error,
  onChange,
}: {
  field: IntakeField;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const id = `fw-${field.id}`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="flex items-center gap-1 text-[0.875rem]">
        {field.label}
        {field.required && <Asterisk className="size-2.5 text-danger" />}
      </Label>
      {field.help && (
        <p className="-mt-0.5 text-[0.75rem] text-muted-foreground">{field.help}</p>
      )}

      {field.type === "select" ? (
        <Select value={value} onValueChange={(v) => onChange(v ?? "")}>
          <SelectTrigger id={id} className={cn("w-full", error && "border-danger")}>
            <SelectValue placeholder="Choose…" />
          </SelectTrigger>
          <SelectContent>
            {(field.options ?? []).map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={id}
          type={field.type === "date" ? "date" : field.type === "email" ? "email" : "text"}
          value={value}
          inputMode={field.type === "currency" || field.type === "number" ? "decimal" : undefined}
          placeholder={field.placeholder ?? placeholderFor(field)}
          aria-invalid={!!error}
          onChange={(e) => onChange(e.target.value)}
          className={cn(error && "border-danger ring-danger/20")}
        />
      )}
      {error && <p className="text-[0.75rem] font-medium text-danger-ink">{error}</p>}
    </div>
  );
}

function placeholderFor(f: IntakeField) {
  if (f.type === "currency") return "$0.00";
  if (f.type === "entity") return "Start typing a name…";
  return "";
}

export function validateField(f: IntakeField, v: string): string | null {
  if (f.required && !v) return `${f.label} is required.`;
  if (!v) return null;
  if (f.type === "email" || f.validation?.pattern === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email address.";
  }
  if (f.type === "currency" || f.type === "number") {
    const n = Number(v.replace(/[$,\s]/g, ""));
    if (Number.isNaN(n)) return "Enter a number.";
    if (f.validation?.min && n < money(f.validation.min)) return `Must be at least ${f.validation.min}.`;
    if (f.validation?.max && n > money(f.validation.max)) return `Must be at most ${f.validation.max}.`;
  }
  if (f.validation?.maxLength && v.length > f.validation.maxLength) {
    return `Keep it under ${f.validation.maxLength} characters.`;
  }
  return null;
}

function money(s: string) {
  return Number(s.replace(/[$,\s]/g, ""));
}
