"use client";

import * as React from "react";
import Link from "next/link";
import {
  Boxes,
  Plus,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BOND_TYPES, type BondType } from "@/lib/playbooks";

const CLASSES = ["Court · Fiduciary", "Contract", "License & Permit", "Notary", "Fidelity", "Misc. commercial"];

export default function BondTypesPage() {
  const [types, setTypes] = React.useState<BondType[]>(BOND_TYPES);
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [bondClass, setBondClass] = React.useState(CLASSES[0]);

  const create = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    setTypes((prev) => [
      {
        id,
        name: trimmed,
        bondClass,
        description: "New bond type — build the intake form and workflow to put it to work.",
        status: "draft",
        activeBonds: 0,
        updated: "Just now",
        owner: "Dana Okafor",
        built: false,
      },
      ...prev,
    ]);
    setName("");
    setBondClass(CLASSES[0]);
    setOpen(false);
  };

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Boxes}
        title="Bond Types"
        info="Each bond type is a playbook: its reusable intake form, the workflow that turns a submission into filled documents and sent emails, the document templates, and the SOP your team follows. Your business rules live here."
      >
        <Button size="sm" className="gap-1.5 px-3" onClick={() => setOpen(true)}>
          <Plus className="size-4" />
          New bond type
        </Button>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8">
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {types.map((t, i) => (
              <Link
                key={t.id}
                href={`/bond-types/${t.id}`}
                className={cn(
                  "group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent/40 sm:px-5",
                  i !== types.length - 1 && "border-b border-border",
                )}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                  <Workflow className="size-[1.1rem]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="truncate text-[0.9375rem] font-semibold text-foreground">
                      {t.name}
                    </span>
                    <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[0.6875rem] font-medium text-secondary-foreground">
                      {t.bondClass}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[0.8125rem] text-muted-foreground">
                    {t.description}
                  </p>
                </div>
                <div className="hidden w-44 shrink-0 text-right md:block">
                  <div className="font-mono text-[0.8125rem] tabular-nums text-foreground">
                    {t.activeBonds.toLocaleString()}
                  </div>
                  <div className="text-[0.6875rem] text-muted-foreground">
                    active · updated {t.updated}
                  </div>
                </div>
                <StatusChip built={t.built} status={t.status} />
                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* New bond type dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New bond type</DialogTitle>
            <DialogDescription>
              Name it and pick its class. You&apos;ll build the intake form and
              workflow next.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="bt-name">Name</Label>
              <Input
                id="bt-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Motor Vehicle Dealer Bond"
                onKeyDown={(e) => e.key === "Enter" && create()}
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bt-class">Class</Label>
              <Select value={bondClass} onValueChange={(v) => v && setBondClass(v)}>
                <SelectTrigger id="bt-class" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CLASSES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={create} disabled={!name.trim()} className="gap-1.5">
              <Plus className="size-4" />
              Create draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatusChip({
  built,
  status,
}: {
  built: boolean;
  status: BondType["status"];
}) {
  if (status === "draft" || !built) {
    return (
      <span className="hidden items-center gap-1.5 rounded-full bg-warning-subtle px-2.5 py-1 text-[0.6875rem] font-medium text-warning-ink sm:inline-flex">
        <CircleDashed className="size-3.5" />
        Draft
      </span>
    );
  }
  return (
    <span className="hidden items-center gap-1.5 rounded-full bg-confirm-subtle px-2.5 py-1 text-[0.6875rem] font-medium text-confirm sm:inline-flex">
      <CircleCheck className="size-3.5" />
      Live
    </span>
  );
}
