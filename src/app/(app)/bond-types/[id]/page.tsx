"use client";

import * as React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Boxes,
  FileInput,
  Workflow as WorkflowIcon,
  ClipboardList,
  LayoutGrid,
  Files,
  Check,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { IntakeFormBuilder } from "@/components/app/playbook/intake-form-builder";
import { WorkflowBuilder } from "@/components/app/playbook/workflow-builder";
import { SopPanel } from "@/components/app/playbook/sop-panel";
import { TemplateDocuments } from "@/components/app/playbook/template-documents";
import {
  PROBATE_PLAYBOOK,
  getBondType,
  getTemplates,
  type Playbook,
  type BondType,
} from "@/lib/playbooks";

function titleCase(id: string) {
  return id
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function starterPlaybook(name: string): Playbook {
  return {
    bondTypeId: name,
    formName: `${name} — intake`,
    formPages: [{ id: "pg0", title: "Request details" }],
    fields: [
      { id: "p1", label: "Principal", type: "entity", required: true },
      { id: "p2", label: "Obligee", type: "entity", required: true },
      { id: "p3", label: "Penal sum", type: "currency", required: true, placeholder: "$0" },
      { id: "p4", label: "Effective date", type: "date", required: true },
    ],
    trigger: { id: "trigger", type: "trigger", title: "Intake form submitted", config: { source: "Intake form submitted" } },
    steps: [
      { id: "st1", type: "validate", title: "Validate request", config: { checks: ["Obligee-approved form match"] } },
      { id: "st2", type: "fill_document", title: "Generate bond + POA", config: { template: "Bond form (obligee-approved)", format: ".docx" } },
      { id: "st3", type: "confirm", title: "Licensed producer signs", config: { role: "Licensed producer", label: "Sign & issue bond" } },
      { id: "st4", type: "send_email", title: "Send executed bond + invoice", config: { to: "Client / Principal", template: "Executed bond + invoice" } },
    ],
    sop: {
      bondTypeId: name,
      title: `${name} — standard operating procedure`,
      summary: "Document how your team places this bond, and where a licensed producer must confirm.",
      body: `Describe the end-to-end procedure for this bond type here.\n\nStart with intake (what to capture), then validation, drafting, the confirm step where a licensed producer binds, and finally delivery and records.\n\nThe Workflow tab is the executable version of this procedure — keep the two in step.`,
      owner: "Dana Okafor",
      updated: "Just now",
      version: "v1",
    },
  };
}

const TABS = [
  { value: "overview", label: "Overview", icon: LayoutGrid },
  { value: "form", label: "Intake Form", icon: FileInput },
  { value: "workflow", label: "Workflow", icon: WorkflowIcon },
  { value: "documents", label: "Documents", icon: Files },
  { value: "sop", label: "SOP", icon: ClipboardList },
];

export default function BondTypeDetailPage() {
  return (
    <React.Suspense fallback={null}>
      <BondTypeDetail />
    </React.Suspense>
  );
}

function BondTypeDetail() {
  const params = useParams();
  const id = String(params.id);
  const searchParams = useSearchParams();
  const [tab, setTab] = React.useState(searchParams.get("tab") ?? "overview");

  const bondType: Pick<BondType, "name" | "bondClass" | "status"> =
    getBondType(id) ?? { name: titleCase(id), bondClass: "Custom", status: "draft" };

  const playbook: Playbook = React.useMemo(
    () => (id === "probate-administrator" ? PROBATE_PLAYBOOK : starterPlaybook(bondType.name)),
    [id, bondType.name],
  );

  const templates = getTemplates(id);
  const automated = countAutomated(playbook);
  const confirms = countConfirms(playbook);

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Boxes}
        title={bondType.name}
        crumbs={[{ label: "Bond Types", href: "/bond-types" }]}
      >
        <span className="hidden rounded-md bg-secondary px-2 py-1 text-[0.6875rem] font-medium text-secondary-foreground sm:inline">
          {bondType.bondClass}
        </span>
        <Button
          size="sm"
          className="gap-1.5 px-3"
          onClick={() =>
            toast.success("Playbook saved", {
              icon: <Check className="size-4 text-confirm" />,
            })
          }
        >
          <Check className="size-4" />
          Save
        </Button>
      </PageHeader>

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as string)}
        className="flex min-h-0 flex-1 flex-col gap-0"
      >
        <div className="border-b border-border px-5 sm:px-6">
          <TabsList variant="line" className="h-12 gap-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <TabsTrigger key={t.value} value={t.value} className="gap-1.5 px-3">
                  <Icon className="size-4" />
                  {t.label}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-4xl px-5 py-7 sm:px-8">
            <TabsContent value="overview" keepMounted>
              <Overview
                playbook={playbook}
                automated={automated}
                confirms={confirms}
                templateCount={templates.length}
                onGo={setTab}
              />
            </TabsContent>
            <TabsContent value="form" keepMounted>
              <IntakeFormBuilder
                bondTypeId={id}
                formName={playbook.formName}
                initialPages={playbook.formPages}
                initialFields={playbook.fields}
              />
            </TabsContent>
            <TabsContent value="workflow" keepMounted>
              <WorkflowBuilder trigger={playbook.trigger} initialSteps={playbook.steps} />
            </TabsContent>
            <TabsContent value="documents" keepMounted>
              <TemplateDocuments bondTypeId={id} initialTemplates={templates} />
            </TabsContent>
            <TabsContent value="sop" keepMounted>
              <SopPanel sop={playbook.sop} />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

function countAutomated(p: Playbook) {
  let n = 0;
  const walk = (steps: Playbook["steps"]) => {
    for (const s of steps) {
      if (s.type !== "confirm" && s.type !== "condition") n++;
      if (s.branches) s.branches.forEach((b) => walk(b.steps));
    }
  };
  walk(p.steps);
  return n;
}
function countConfirms(p: Playbook) {
  let n = 0;
  const walk = (steps: Playbook["steps"]) => {
    for (const s of steps) {
      if (s.type === "confirm") n++;
      if (s.branches) s.branches.forEach((b) => walk(b.steps));
    }
  };
  walk(p.steps);
  return n;
}

function Overview({
  playbook,
  automated,
  confirms,
  templateCount,
  onGo,
}: {
  playbook: Playbook;
  automated: number;
  confirms: number;
  templateCount: number;
  onGo: (v: string) => void;
}) {
  const cards = [
    {
      tab: "form",
      icon: FileInput,
      title: "Intake Form",
      stat: `${playbook.fields.length} fields`,
      desc: "The reusable form that captures a request and starts the workflow.",
    },
    {
      tab: "workflow",
      icon: WorkflowIcon,
      title: "Workflow",
      stat: `${automated} automated · ${confirms} confirm`,
      desc: "Documents fill, emails send, and binding actions stop for your confirm.",
    },
    {
      tab: "documents",
      icon: Files,
      title: "Documents",
      stat: `${templateCount} templates`,
      desc: "The Word & PDF packages this bond type fills automatically.",
    },
    {
      tab: "sop",
      icon: ClipboardList,
      title: "SOP",
      stat: `${playbook.sop.version} · ${playbook.sop.updated}`,
      desc: "The written procedure your team follows — the human-readable companion.",
    },
  ];
  return (
    <div>
      <p className="max-w-2xl text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground">
        A bond type is a playbook. Build its intake form, define the workflow that runs
        on submission, and document the SOP. Once it&apos;s live, SuretyOS handles every
        request of this type — stopping only where a licensed producer must confirm.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.tab}
              type="button"
              onClick={() => onGo(c.tab)}
              className="group flex flex-col rounded-xl border border-border bg-card p-4 text-left shadow-[var(--shadow-card)] transition-all hover:border-confirm/40 hover:shadow-[var(--shadow-raised)]"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-confirm-subtle text-confirm">
                <Icon className="size-[1.1rem]" />
              </span>
              <span className="mt-3 text-[0.9375rem] font-semibold text-foreground">
                {c.title}
              </span>
              <span className="mt-0.5 font-mono text-[0.75rem] tabular-nums text-muted-foreground">
                {c.stat}
              </span>
              <span className="mt-2 text-pretty text-[0.8125rem] leading-snug text-muted-foreground">
                {c.desc}
              </span>
              <span className="mt-3 inline-flex items-center gap-1 text-[0.8125rem] font-medium text-confirm">
                Open
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
