"use client";

import * as React from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { CheckCircle2, ShieldCheck, Lock } from "lucide-react";
import { FormWizard } from "@/components/app/intake/form-wizard";
import { getPlaybookForm, getBondType } from "@/lib/playbooks";
import { addStoredSubmission } from "@/lib/submission-store";
import mark from "../../../../public/brand/mark-512.png";

const AGENCY = "Keystone Surety Partners";
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function PublicIntakePage() {
  const params = useParams();
  const id = String(params.id);
  const form = getPlaybookForm(id);
  const bt = getBondType(id);
  const [done, setDone] = React.useState<string | null>(null);

  const submit = (values: Record<string, string>) => {
    const get = (...needles: string[]) => {
      const f = form.fields.find((x) =>
        needles.some((n) => x.label.toLowerCase().includes(n)),
      );
      return f ? values[f.id] ?? "" : "";
    };
    const principal = get("company name") || get("principal") || "New client";
    const penalRaw = get("penal sum");
    const num = Number(penalRaw.replace(/[^0-9.]/g, "")) || 0;
    const penalSum = num ? usd.format(num) : penalRaw || "—";
    const ref = "SUB-2026-" + String(Date.now()).slice(-4);

    addStoredSubmission({
      id: ref,
      bondTypeId: id,
      bondTypeName: bt?.name ?? form.formName,
      bondClass: bt?.bondClass ?? "Custom",
      principal,
      obligee: get("obligee") || "—",
      penalSum,
      penalSumNum: num,
      premium: num ? usd.format(Math.round(num * 0.01)) : "—",
      email: get("email", "requestor") || "",
      submittedAt: "Just now",
      createdAt: Date.now(),
      stage: "New",
      fields: form.fields.map((f) => ({
        label: f.label,
        value: values[f.id] || "—",
        mono: f.type === "currency" || f.type === "number",
      })),
    });
    setDone(ref);
  };

  return (
    <div className="min-h-dvh bg-background">
      {/* Slim brand bar */}
      <header className="flex h-14 items-center gap-2.5 border-b border-border px-5 sm:px-8">
        <Image src={mark} alt="" width={26} height={26} className="rounded-[28%] ring-1 ring-black/5" />
        <span className="text-[0.9375rem] font-semibold text-foreground">{AGENCY}</span>
        <span className="ml-auto flex items-center gap-1.5 text-[0.75rem] text-muted-foreground">
          <Lock className="size-3.5" />
          Secure intake
        </span>
      </header>

      <main className="mx-auto w-full max-w-xl px-5 py-10 sm:px-8 sm:py-14">
        {done ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-[var(--shadow-card)]">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-confirm-subtle text-confirm">
              <CheckCircle2 className="size-7" />
            </span>
            <h1 className="mt-5 text-balance font-serif text-2xl font-medium tracking-[-0.01em] text-foreground">
              Request received
            </h1>
            <p className="mt-2 text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground">
              Thank you — {AGENCY} has your request for a{" "}
              {bt?.name ?? "bond"} and is preparing it now. We&apos;ll email the
              executed bond and invoice to you.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-surface-sunken px-3 py-2">
              <span className="text-[0.8125rem] text-muted-foreground">Reference</span>
              <span className="font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">
                {done}
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8">
            <FormWizard
              title={bt?.name ?? form.formName}
              subtitle="Complete this request and we'll prepare your bond. It takes about two minutes."
              agencyName={AGENCY}
              pages={form.formPages}
              fields={form.fields}
              onSubmit={submit}
            />
          </div>
        )}

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[0.75rem] text-muted-foreground">
          <ShieldCheck className="size-3.5" />
          Powered by SuretyOS · A licensed producer reviews and binds every bond.
        </p>
      </main>
    </div>
  );
}
