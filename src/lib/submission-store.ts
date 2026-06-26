"use client";

import * as React from "react";
import type { Submission, SubRow } from "./submissions";

/**
 * A tiny client-side store (localStorage) that closes the intake loop without a
 * backend: the public shared form writes here, and the Submissions book + the
 * Operator Console read from here so a real client submission shows up live.
 */

export interface StoredSubmission {
  id: string;
  bondTypeId: string;
  bondTypeName: string;
  bondClass: string;
  principal: string;
  obligee: string;
  penalSum: string;
  penalSumNum: number;
  premium: string;
  email: string;
  submittedAt: string;
  createdAt: number;
  stage: "New" | "In review";
  fields: { label: string; value: string; mono?: boolean }[];
}

const KEY = "suretyos.submissions.v1";
const EVT = "suretyos-submissions";

function read(): StoredSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function write(list: StoredSubmission[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVT));
}

export function addStoredSubmission(s: StoredSubmission) {
  write([s, ...read()]);
}

/** Confirm = move the intake into "In review" (off the Console's needs-you list). */
export function confirmStoredSubmission(id: string) {
  write(read().map((s) => (s.id === id ? { ...s, stage: "In review" } : s)));
}

export function dismissStoredSubmission(id: string) {
  write(read().filter((s) => s.id !== id));
}

export function getStoredSubmission(id: string): StoredSubmission | undefined {
  return read().find((s) => s.id === id);
}

export function useStoredSubmissions(): StoredSubmission[] {
  const [list, setList] = React.useState<StoredSubmission[]>([]);
  React.useEffect(() => {
    const sync = () => setList(read());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return list;
}

export function storedToRow(s: StoredSubmission): SubRow {
  return {
    id: s.id,
    bondTypeId: s.bondTypeId,
    bondTypeName: s.bondTypeName,
    bondClass: s.bondClass,
    principal: s.principal,
    obligee: s.obligee,
    penalSum: s.penalSum,
    penalSumNum: s.penalSumNum,
    premium: s.premium,
    stage: s.stage,
    source: "Shared form",
    carrier: "—",
    submittedBy: s.email,
    submittedAt: s.submittedAt,
    year: 2026,
  };
}

export function storedToSubmission(s: StoredSubmission): Submission {
  const inReview = s.stage === "In review";
  return {
    id: s.id,
    bondTypeId: s.bondTypeId,
    bondTypeName: s.bondTypeName,
    principal: s.principal,
    obligee: s.obligee,
    penalSum: s.penalSum,
    premium: s.premium,
    stage: s.stage,
    source: "Shared form",
    submittedBy: s.email,
    submittedAt: s.submittedAt,
    fields: s.fields,
    documents: inReview
      ? [
          { id: "d1", name: `${s.bondTypeName} form`, kind: "Bond form", format: ".docx", status: "Generated", updated: s.submittedAt },
          { id: "d2", name: "Carrier Power of Attorney", kind: "POA", format: ".pdf", status: "Generated", updated: s.submittedAt },
        ]
      : [],
    activity: [
      { time: s.submittedAt, actor: "Shared form", action: `Submitted by ${s.email}`, kind: "system" },
      { time: s.submittedAt, actor: "Intake desk", action: `Parsed & classified ${s.bondClass}`, kind: "agent" },
      ...(inReview
        ? ([
            { time: s.submittedAt, actor: "Dana Okafor", action: "Confirmed parsed details", kind: "human" },
            { time: s.submittedAt, actor: "Drafting desk", action: "Generating bond + POA", kind: "agent" },
          ] as const)
        : ([{ time: s.submittedAt, actor: "SuretyOS", action: "Queued confirm for a licensed producer", kind: "agent" }] as const)),
    ],
    communications: [
      {
        time: s.submittedAt,
        direction: "out",
        channel: "Email",
        party: s.email,
        subject: "We've received your bond request",
        preview: `Thanks — we have your ${s.bondTypeName.toLowerCase()} request and are preparing it now.`,
      },
    ],
  };
}
