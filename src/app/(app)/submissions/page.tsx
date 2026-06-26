"use client";

import * as React from "react";
import Link from "next/link";
import {
  SquareKanban,
  Search,
  Link2,
  Mail,
  Database,
  Globe,
  ChevronRight,
  Table2,
  Columns3,
  Download,
  X,
  GripVertical,
} from "lucide-react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  pointerWithin,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/lib/export-csv";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  BOOK,
  STAGES,
  BOND_CLASSES,
  SOURCES,
  YEARS,
  type SubRow,
  type SubStage,
  type SubSource,
} from "@/lib/submissions";
import { useStoredSubmissions, storedToRow } from "@/lib/submission-store";

const STAGE_CHIP: Record<SubStage, string> = {
  New: "bg-info-subtle text-info-ink",
  "In review": "bg-warning-subtle text-warning-ink",
  Submitted: "bg-secondary text-secondary-foreground",
  Approved: "bg-confirm-subtle text-confirm",
  Issued: "bg-confirm-subtle text-confirm",
};

const SOURCE_META: Record<SubSource, { icon: typeof Mail; chip: string }> = {
  "Shared form": { icon: Link2, chip: "bg-confirm-subtle text-confirm" },
  Email: { icon: Mail, chip: "bg-info-subtle text-info-ink" },
  "AMS task": { icon: Database, chip: "bg-secondary text-secondary-foreground" },
  "Web lead": { icon: Globe, chip: "bg-warning-subtle text-warning-ink" },
};

const ALL = "all";

export default function SubmissionsPage() {
  const [view, setView] = React.useState<"table" | "board">("table");
  const [q, setQ] = React.useState("");
  const [stage, setStage] = React.useState<string>(ALL);
  const [cls, setCls] = React.useState<string>(ALL);
  const [source, setSource] = React.useState<string>(ALL);
  const [year, setYear] = React.useState<string>(ALL);

  // Stage moves made by dragging cards on the Board — kept in memory, applied over the source data.
  const [moves, setMoves] = React.useState<Record<string, SubStage>>({});

  const stored = useStoredSubmissions();
  const all = React.useMemo(
    () =>
      [...stored.map(storedToRow), ...BOOK].map((r) =>
        moves[r.id] ? { ...r, stage: moves[r.id] } : r,
      ),
    [stored, moves],
  );

  const filtered = React.useMemo(() => {
    const query = q.trim().toLowerCase();
    return all.filter((r) => {
      if (stage !== ALL && r.stage !== stage) return false;
      if (cls !== ALL && r.bondClass !== cls) return false;
      if (source !== ALL && r.source !== source) return false;
      if (year !== ALL && String(r.year) !== year) return false;
      if (query) {
        const hay = `${r.id} ${r.principal} ${r.bondTypeName} ${r.obligee} ${r.carrier}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [all, q, stage, cls, source, year]);

  const moveCard = React.useCallback((id: string, to: SubStage, principal: string) => {
    setMoves((m) => ({ ...m, [id]: to }));
    toast.success(`${principal} moved to ${to}`);
  }, []);

  const activeFilters = [stage, cls, source, year].filter((v) => v !== ALL).length + (q ? 1 : 0);
  const clear = () => {
    setQ("");
    setStage(ALL);
    setCls(ALL);
    setSource(ALL);
    setYear(ALL);
  };

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={SquareKanban}
        title="Submissions"
        info="Every request moving toward issuance. Switch between the pipeline Board (by stage) and the full searchable Book of the multi-year history. Each submission opens to its activity, documents and client comms."
      >
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 px-3"
          onClick={() =>
            downloadCsv(
              "suretyos-submissions",
              ["Submission", "Principal", "Bond type", "Class", "Penal sum", "Stage", "Source", "Date"],
              filtered.map((r) => [r.id, r.principal, r.bondTypeName, r.bondClass, r.penalSum, r.stage, r.source, r.submittedAt]),
            )
          }
        >
          <Download className="size-4" />
          Export
        </Button>
        <div className="flex items-center rounded-lg border border-border p-0.5">
          <ViewBtn active={view === "table"} onClick={() => setView("table")} icon={Table2} label="Book" />
          <ViewBtn active={view === "board"} onClick={() => setView("board")} icon={Columns3} label="Board" />
        </div>
      </PageHeader>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-3 sm:px-6">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search principal, bond #, obligee, carrier…"
            className="h-9 pl-9"
          />
        </div>
        <FilterSelect value={stage} onChange={setStage} placeholder="Stage" options={STAGES} />
        <FilterSelect value={cls} onChange={setCls} placeholder="Class" options={BOND_CLASSES} />
        <FilterSelect value={source} onChange={setSource} placeholder="Source" options={SOURCES} />
        <FilterSelect value={year} onChange={setYear} placeholder="Year" options={YEARS.map(String)} />
        {activeFilters > 0 && (
          <button
            onClick={clear}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-3.5" />
            Clear
          </button>
        )}
        <span className="ml-auto text-[0.8125rem] text-muted-foreground">
          <span className="font-mono tabular-nums text-foreground">{filtered.length}</span> of{" "}
          <span className="font-mono tabular-nums">{all.length}</span>
        </span>
      </div>

      {view === "table" ? (
        <BookTable rows={filtered} />
      ) : (
        <Board rows={filtered} onMove={moveCard} />
      )}
    </div>
  );
}

function ViewBtn({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Table2;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[0.8125rem] font-medium transition-colors",
        active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  );
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: string[];
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? ALL)}>
      <SelectTrigger
        className={cn("h-9 w-auto min-w-[7rem] gap-1.5", value !== ALL && "border-confirm/40")}
      >
        <span className={cn("truncate text-[0.8125rem]", value === ALL ? "text-muted-foreground" : "font-medium text-foreground")}>
          {value === ALL ? placeholder : value}
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {placeholder.toLowerCase()}s</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function BookTable({ rows }: { rows: SubRow[] }) {
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 z-10 bg-background">
          <tr className="border-b border-border text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            <th className="hidden px-5 py-2.5 font-semibold lg:table-cell sm:px-6">Bond #</th>
            <th className="px-5 py-2.5 font-semibold sm:px-6">Principal</th>
            <th className="hidden px-3 py-2.5 font-semibold md:table-cell">Class</th>
            <th className="px-3 py-2.5 text-right font-semibold">Penal sum</th>
            <th className="px-3 py-2.5 font-semibold">Stage</th>
            <th className="hidden px-3 py-2.5 font-semibold lg:table-cell">Source</th>
            <th className="hidden px-3 py-2.5 font-semibold sm:table-cell">Date</th>
            <th className="w-8 px-3 py-2.5" />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const src = SOURCE_META[r.source];
            const SrcIcon = src.icon;
            return (
              <tr key={r.id} className="group border-b border-border/70 transition-colors hover:bg-accent/40">
                <td className="hidden px-5 py-2.5 align-middle lg:table-cell sm:px-6">
                  <Link href={`/submissions/${r.id}`} className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">
                    {r.id}
                  </Link>
                </td>
                <td className="px-5 py-2.5 align-middle sm:px-6">
                  <Link href={`/submissions/${r.id}`} className="block">
                    <div className="text-[0.875rem] font-medium text-foreground">{r.principal}</div>
                    <div className="truncate text-[0.75rem] text-muted-foreground">{r.bondTypeName}</div>
                  </Link>
                </td>
                <td className="hidden px-3 py-2.5 align-middle text-[0.8125rem] text-muted-foreground md:table-cell">
                  {r.bondClass}
                </td>
                <td className="px-3 py-2.5 text-right align-middle font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">
                  {r.penalSum}
                </td>
                <td className="px-3 py-2.5 align-middle">
                  <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", STAGE_CHIP[r.stage])}>
                    {r.stage}
                  </span>
                </td>
                <td className="hidden px-3 py-2.5 align-middle lg:table-cell">
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.625rem] font-medium", src.chip)}>
                    <SrcIcon className="size-2.5" />
                    {r.source}
                  </span>
                </td>
                <td className="hidden px-3 py-2.5 align-middle text-[0.8125rem] text-muted-foreground sm:table-cell">
                  {r.submittedAt}
                </td>
                <td className="px-3 py-2.5 align-middle">
                  <Link href={`/submissions/${r.id}`} aria-label={`Open ${r.id}`}>
                    <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {rows.length === 0 && (
        <p className="px-6 py-14 text-center text-[0.875rem] text-muted-foreground">
          No submissions match these filters.
        </p>
      )}
    </div>
  );
}

function Board({
  rows,
  onMove,
}: {
  rows: SubRow[];
  onMove: (id: string, to: SubStage, principal: string) => void;
}) {
  const [active, setActive] = React.useState<SubRow | null>(null);
  // Require a small drag distance so a plain click still navigates the card's link.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const byId = React.useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);

  const onDragStart = (e: DragStartEvent) => setActive(byId.get(String(e.active.id)) ?? null);
  const onDragEnd = (e: DragEndEvent) => {
    setActive(null);
    const card = byId.get(String(e.active.id));
    const to = e.over?.id as SubStage | undefined;
    if (card && to && card.stage !== to && STAGES.includes(to)) {
      onMove(card.id, to, card.principal);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActive(null)}
    >
      <div className="min-h-0 flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex h-full min-w-max gap-3 px-5 py-5 sm:px-6">
          {STAGES.map((stage) => (
            <BoardColumn key={stage} stage={stage} items={rows.filter((s) => s.stage === stage)} dragging={!!active} />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {active ? <BoardCard row={active} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}

function BoardColumn({ stage, items, dragging }: { stage: SubStage; items: SubRow[]; dragging: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <section className="flex h-full w-72 shrink-0 flex-col">
      <div className="mb-2 flex items-center gap-2 px-1">
        <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[0.6875rem] font-medium", STAGE_CHIP[stage])}>{stage}</span>
        <span className="font-mono text-[0.75rem] tabular-nums text-muted-foreground">{items.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "min-h-0 flex-1 space-y-2.5 overflow-y-auto rounded-xl border p-2 transition-colors",
          isOver ? "border-confirm/50 bg-confirm-subtle/40" : "border-transparent bg-surface-sunken/60",
          dragging && !isOver && "border-dashed border-border",
        )}
      >
        {items.slice(0, 40).map((s) => (
          <DraggableCard key={s.id} row={s} />
        ))}
        {items.length === 0 && (
          <p className="px-2 py-6 text-center text-[0.8125rem] text-muted-foreground">
            {dragging ? "Drop here" : "Nothing here."}
          </p>
        )}
      </div>
    </section>
  );
}

function DraggableCard({ row }: { row: SubRow }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: row.id });
  return (
    <div ref={setNodeRef} className={cn(isDragging && "opacity-40")}>
      <BoardCard row={row} dragHandleProps={{ ...attributes, ...listeners }} />
    </div>
  );
}

function BoardCard({
  row: s,
  dragHandleProps,
  overlay,
}: {
  row: SubRow;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  overlay?: boolean;
}) {
  const src = SOURCE_META[s.source];
  const SrcIcon = src.icon;
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-3 shadow-[var(--shadow-card)] transition-all",
        overlay ? "w-64 rotate-2 cursor-grabbing shadow-[var(--shadow-raised)]" : "hover:border-confirm/40 hover:shadow-[var(--shadow-raised)]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          {dragHandleProps && (
            <button
              type="button"
              aria-label="Drag to move stage"
              className="-ml-1 cursor-grab touch-none rounded p-0.5 text-muted-foreground/60 transition-colors hover:bg-secondary hover:text-foreground active:cursor-grabbing"
              {...dragHandleProps}
            >
              <GripVertical className="size-3.5" />
            </button>
          )}
          <span className="truncate font-mono text-[0.6875rem] tabular-nums text-muted-foreground">{s.id}</span>
        </div>
        <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.625rem] font-medium", src.chip)}>
          <SrcIcon className="size-2.5" />
          {s.source}
        </span>
      </div>
      <Link href={`/submissions/${s.id}`} className="mt-1.5 block" tabIndex={overlay ? -1 : undefined}>
        <h3 className="text-[0.875rem] font-semibold leading-snug text-foreground hover:text-confirm">{s.principal}</h3>
        <p className="mt-0.5 line-clamp-1 text-[0.75rem] text-muted-foreground">{s.bondTypeName}</p>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="font-mono text-[0.8125rem] font-semibold tabular-nums text-foreground">{s.penalSum}</span>
          <span className="text-[0.6875rem] text-muted-foreground">{s.submittedAt}</span>
        </div>
      </Link>
    </div>
  );
}
