"use client";

import { useParams } from "next/navigation";
import { Files } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { TemplateEditor } from "@/components/app/playbook/template-editor";
import { getTemplate, getBondType } from "@/lib/playbooks";

export default function TemplateEditorPage() {
  const params = useParams();
  const id = String(params.id);
  const templateId = String(params.templateId);
  const template = getTemplate(id, templateId);
  const bt = getBondType(id);
  const name = bt?.name ?? id;

  if (!template) {
    return (
      <div className="flex h-full flex-col">
        <PageHeader
          icon={Files}
          title="Template"
          crumbs={[
            { label: "Bond Types", href: "/bond-types" },
            { label: name, href: `/bond-types/${id}?tab=documents` },
          ]}
        />
        <div className="flex flex-1 items-center justify-center p-6 text-[0.9375rem] text-muted-foreground">
          Template not found.
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Files}
        title={template.name}
        crumbs={[
          { label: "Bond Types", href: "/bond-types" },
          { label: name, href: `/bond-types/${id}?tab=documents` },
        ]}
      />
      <div className="min-h-0 flex-1">
        <TemplateEditor bondTypeId={id} template={template} />
      </div>
    </div>
  );
}
