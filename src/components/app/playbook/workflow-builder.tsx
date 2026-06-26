"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DraggableAttributes,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  Trash2,
  Settings2,
  GitBranch,
  GripVertical,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  STEP_META,
  PALETTE,
  KIND_STYLES,
  type StepType,
} from "@/lib/workflow-steps";
import type { WorkflowStep } from "@/lib/playbooks";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { InfoTip } from "@/components/app/info-tip";

let idCounter = 0;
const newId = () => `step-${++idCounter}-${PALETTE.length}`;

function freshStep(type: StepType): WorkflowStep {
  const meta = STEP_META[type];
  const base: WorkflowStep = { id: newId(), type, title: meta.label, config: {} };
  if (type === "condition") {
    base.title = "New condition";
    base.config = { field: "Penal sum", operator: "greater than", value: "" };
    base.branches = [
      { id: newId(), label: "If true", steps: [] },
      { id: newId(), label: "Otherwise", steps: [] },
    ];
  }
  return base;
}

type HandleProps = {
  attributes: DraggableAttributes;
  listeners: Record<string, unknown> | undefined;
};

export function WorkflowBuilder({
  trigger,
  initialSteps,
}: {
  trigger: WorkflowStep;
  initialSteps: WorkflowStep[];
}) {
  const [steps, setSteps] = React.useState<WorkflowStep[]>(initialSteps);
  const reduce = useReducedMotion();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const setConfig = (id: string, key: string, value: string | string[]) =>
    setSteps((prev) =>
      mapTree(prev, id, (s) => ({ ...s, config: { ...s.config, [key]: value } })),
    );
  const setTitle = (id: string, title: string) =>
    setSteps((prev) => mapTree(prev, id, (s) => ({ ...s, title })));
  const remove = (id: string) => setSteps((prev) => removeTree(prev, id));

  const insertAt = (index: number, type: StepType) =>
    setSteps((prev) => {
      const next = [...prev];
      next.splice(index, 0, freshStep(type));
      return next;
    });
  const addToBranch = (branchId: string, type: StepType) =>
    setSteps((prev) =>
      prev.map((s) =>
        s.branches
          ? {
              ...s,
              branches: s.branches.map((b) =>
                b.id === branchId ? { ...b, steps: [...b.steps, freshStep(type)] } : b,
              ),
            }
          : s,
      ),
    );

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    setSteps((prev) => {
      const from = prev.findIndex((s) => s.id === active.id);
      const to = prev.findIndex((s) => s.id === over.id);
      if (from < 0 || to < 0) return prev;
      return arrayMove(prev, from, to);
    });
  };

  return (
    <div>
      <div className="mb-3 flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground">
        <GripVertical className="size-4" />
        Drag steps to reorder · click the gear to configure
        <InfoTip>
          Steps come in four kinds: a <b>Trigger</b> starts the flow; <b>Actions</b> do
          work (validate, fill documents, send email, submit to carrier, sync the AMS);
          <b> Logic</b> branches the flow with a Condition; and a <b>Confirm</b> stops
          for a licensed producer. Add steps with the + buttons between rows.
        </InfoTip>
      </div>

      {/* Trigger */}
      <StepNode step={trigger} trigger onConfig={() => {}} />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          {steps.map((step, i) => (
            <div key={step.id}>
              <Connector />
              <InsertButton onAdd={(t) => insertAt(i, t)} />
              <SortableStep
                step={step}
                reduce={!!reduce}
                onConfig={setConfig}
                onTitle={(v) => setTitle(step.id, v)}
                onRemove={() => remove(step.id)}
              >
                {step.type === "condition" && step.branches && (
                  <Branches
                    branches={step.branches}
                    onConfig={setConfig}
                    onTitle={setTitle}
                    onRemove={remove}
                    onAdd={addToBranch}
                  />
                )}
              </SortableStep>
            </div>
          ))}
        </SortableContext>
      </DndContext>

      <Connector />
      <InsertButton onAdd={(t) => insertAt(steps.length, t)} end />
    </div>
  );
}

function SortableStep({
  step,
  reduce,
  onConfig,
  onTitle,
  onRemove,
  children,
}: {
  step: WorkflowStep;
  reduce: boolean;
  onConfig: (id: string, key: string, value: string | string[]) => void;
  onTitle: (v: string) => void;
  onRemove: () => void;
  children?: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: step.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: reduce ? undefined : transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("relative", isDragging && "z-20 opacity-90")}
    >
      <StepNode
        step={step}
        onConfig={onConfig}
        onTitle={onTitle}
        onRemove={onRemove}
        dragging={isDragging}
        handleProps={{ attributes, listeners }}
      >
        {children}
      </StepNode>
    </div>
  );
}

/* ---- tree helpers (top level + one branch level) ------------------------- */

function mapTree(
  steps: WorkflowStep[],
  id: string,
  fn: (s: WorkflowStep) => WorkflowStep,
): WorkflowStep[] {
  return steps.map((s) => {
    if (s.id === id) return fn(s);
    if (s.branches)
      return {
        ...s,
        branches: s.branches.map((b) => ({
          ...b,
          steps: b.steps.map((ss) => (ss.id === id ? fn(ss) : ss)),
        })),
      };
    return s;
  });
}

function removeTree(steps: WorkflowStep[], id: string): WorkflowStep[] {
  return steps
    .filter((s) => s.id !== id)
    .map((s) =>
      s.branches
        ? { ...s, branches: s.branches.map((b) => ({ ...b, steps: b.steps.filter((ss) => ss.id !== id) })) }
        : s,
    );
}

/* ---- connectors & insert ------------------------------------------------- */

function Connector() {
  return <div className="ml-[1.4375rem] h-4 w-px bg-border" aria-hidden />;
}

function InsertButton({
  onAdd,
  end = false,
}: {
  onAdd: (t: StepType) => void;
  end?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className={cn("ml-[0.5625rem] flex items-center", end ? "py-0" : "-my-2 py-2")}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <button
              type="button"
              aria-label="Add step"
              className={cn(
                "inline-flex size-6 items-center justify-center rounded-full border border-dashed border-border bg-card text-muted-foreground transition-colors hover:border-confirm hover:text-confirm",
                end && "border-solid",
              )}
            >
              <Plus className="size-3.5" />
            </button>
          }
        />
        <PopoverContent align="start" className="w-64 p-1.5">
          <p className="px-2 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            Add a step
          </p>
          <div className="max-h-72 overflow-y-auto">
            {PALETTE.map((t) => {
              const meta = STEP_META[t];
              const Icon = meta.icon;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    onAdd(t);
                    setOpen(false);
                  }}
                  className="flex w-full items-start gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md",
                      KIND_STYLES[meta.kind].chip,
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.8125rem] font-medium text-foreground">
                      {meta.label}
                    </span>
                    <span className="block text-[0.75rem] leading-snug text-muted-foreground">
                      {meta.blurb}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
      {end && (
        <span className="ml-2.5 text-[0.8125rem] font-medium text-muted-foreground">
          Add step
        </span>
      )}
    </div>
  );
}

/* ---- step node ----------------------------------------------------------- */

function StepNode({
  step,
  trigger = false,
  dragging = false,
  handleProps,
  onConfig,
  onTitle,
  onRemove,
  children,
}: {
  step: WorkflowStep;
  trigger?: boolean;
  dragging?: boolean;
  handleProps?: HandleProps;
  onConfig: (id: string, key: string, value: string | string[]) => void;
  onTitle?: (v: string) => void;
  onRemove?: () => void;
  children?: React.ReactNode;
}) {
  const meta = STEP_META[step.type];
  const Icon = meta.icon;
  const kind = KIND_STYLES[meta.kind];
  const [open, setOpen] = React.useState(false);

  return (
    <div>
      <div
        className={cn(
          "rounded-xl border bg-card shadow-[var(--shadow-card)] transition-shadow",
          trigger ? "border-info/40" : "border-border",
          dragging && "shadow-[var(--shadow-raised)] ring-1 ring-confirm/40",
        )}
      >
        <div className="flex items-start gap-2 p-3.5">
          {handleProps && !trigger ? (
            <button
              type="button"
              aria-label="Drag to reorder"
              className="-ml-1 mt-1 inline-flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:bg-accent hover:text-foreground active:cursor-grabbing"
              {...handleProps.attributes}
              {...handleProps.listeners}
            >
              <GripVertical className="size-4" />
            </button>
          ) : (
            <span className="w-1 shrink-0" />
          )}

          <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", kind.chip)}>
            <Icon className="size-[1.05rem]" />
          </span>

          <div className="min-w-0 flex-1">
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              {trigger ? "Trigger" : meta.label}
            </span>
            <h4 className="mt-0.5 truncate text-[0.9375rem] font-semibold text-foreground">
              {step.title}
            </h4>
            <ConfigSummary step={step} />
          </div>

          {!trigger && (
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label="Configure step"
                aria-expanded={open}
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                  open && "bg-accent text-foreground",
                )}
              >
                <Settings2 className="size-4" />
              </button>
              {onRemove && (
                <button
                  type="button"
                  onClick={onRemove}
                  aria-label="Remove step"
                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-danger-subtle hover:text-danger-ink"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          )}
        </div>

        <AnimatePresence initial={false}>
          {open && !trigger && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="border-t border-border px-3.5 py-3.5">
                <StepConfig step={step} onConfig={onConfig} onTitle={onTitle} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {children}
    </div>
  );
}

function ConfigSummary({ step }: { step: WorkflowStep }) {
  const meta = STEP_META[step.type];
  const parts: string[] = [];
  for (const f of meta.fields) {
    const v = step.config[f.key];
    if (Array.isArray(v) && v.length) parts.push(`${v.length} ${f.label.toLowerCase()}`);
    else if (typeof v === "string" && v) parts.push(v);
  }
  if (step.type === "condition") {
    const { field, operator, value } = step.config as Record<string, string>;
    const c = [field, operator, value].filter(Boolean).join(" ");
    return c ? <p className="mt-1 text-[0.8125rem] text-muted-foreground">{c}</p> : null;
  }
  if (!parts.length) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {parts.map((p, i) => (
        <span key={i} className="rounded-md bg-surface-sunken px-1.5 py-0.5 text-[0.75rem] text-muted-foreground">
          {p}
        </span>
      ))}
    </div>
  );
}

function StepConfig({
  step,
  onConfig,
  onTitle,
}: {
  step: WorkflowStep;
  onConfig: (id: string, key: string, value: string | string[]) => void;
  onTitle?: (v: string) => void;
}) {
  const meta = STEP_META[step.type];
  return (
    <div className="space-y-3.5">
      {onTitle && (
        <Field label="Step name">
          <Input value={step.title} onChange={(e) => onTitle(e.target.value)} className="h-9" />
        </Field>
      )}
      {meta.fields.map((f) => {
        const value = step.config[f.key];
        if (f.control === "multiselect") {
          const arr = Array.isArray(value) ? value : [];
          return (
            <Field key={f.key} label={f.label}>
              <div className="flex flex-wrap gap-1.5">
                {f.options!.map((opt) => {
                  const on = arr.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        onConfig(step.id, f.key, on ? arr.filter((x) => x !== opt) : [...arr, opt])
                      }
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.8125rem] transition-colors",
                        on
                          ? "border-confirm/40 bg-confirm-subtle text-confirm"
                          : "border-border bg-card text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {on && <Check className="size-3" strokeWidth={3} />}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </Field>
          );
        }
        if (f.control === "select") {
          return (
            <Field key={f.key} label={f.label}>
              <Select
                value={typeof value === "string" ? value : ""}
                onValueChange={(v) => onConfig(step.id, f.key, v ?? "")}
              >
                <SelectTrigger className="h-9 w-full">
                  <SelectValue placeholder="Choose…" />
                </SelectTrigger>
                <SelectContent>
                  {f.options!.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          );
        }
        return (
          <Field key={f.key} label={f.label}>
            <Input
              value={typeof value === "string" ? value : ""}
              placeholder={f.placeholder}
              onChange={(e) => onConfig(step.id, f.key, e.target.value)}
              className="h-9"
            />
          </Field>
        );
      })}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[0.75rem] font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function Branches({
  branches,
  onConfig,
  onTitle,
  onRemove,
  onAdd,
}: {
  branches: NonNullable<WorkflowStep["branches"]>;
  onConfig: (id: string, key: string, value: string | string[]) => void;
  onTitle: (id: string, v: string) => void;
  onRemove: (id: string) => void;
  onAdd: (branchId: string, type: StepType) => void;
}) {
  return (
    <div className="ml-[1.4375rem] mt-0 grid gap-3 border-l border-border pl-5 pt-3 md:grid-cols-2">
      {branches.map((b) => (
        <div key={b.id} className="rounded-lg border border-border bg-surface-sunken/60 p-2.5">
          <div className="mb-2 flex items-center gap-1.5 px-0.5">
            <GitBranch className="size-3.5 text-warning-ink" />
            <span className="text-[0.75rem] font-semibold uppercase tracking-[0.05em] text-warning-ink">
              {b.label}
            </span>
          </div>
          <div className="space-y-2">
            {b.steps.length === 0 && (
              <p className="px-1 py-2 text-[0.8125rem] text-muted-foreground">No steps yet.</p>
            )}
            {b.steps.map((s) => (
              <StepNode
                key={s.id}
                step={s}
                onConfig={onConfig}
                onTitle={(v) => onTitle(s.id, v)}
                onRemove={() => onRemove(s.id)}
              />
            ))}
            <InsertButton onAdd={(t) => onAdd(b.id, t)} end />
          </div>
        </div>
      ))}
    </div>
  );
}
