"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ClipboardList, Workflow as WorkflowIcon } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { SopPanel } from "@/components/app/playbook/sop-panel";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSop, getBondType } from "@/lib/playbooks";

export default function SopDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const sop = getSop(id);
  const bt = getBondType(id);
  const name = bt?.name ?? id;

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={ClipboardList}
        title={name}
        crumbs={[{ label: "SOPs", href: "/sops" }]}
      >
        <Link
          href={`/bond-types/${id}?tab=workflow`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 px-3")}
        >
          <WorkflowIcon className="size-4" />
          Open workflow
        </Link>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-5 py-7 sm:px-8">
          <SopPanel sop={sop} />
        </div>
      </div>
    </div>
  );
}
