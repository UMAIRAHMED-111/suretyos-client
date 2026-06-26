import type { DeskId } from "./desks";

export type ActorKind = "agent" | "human" | "system";

export interface ActivityEntry {
  id: string;
  day: string;
  time: string;
  actor: string;
  action: string;
  kind: ActorKind;
  desk?: DeskId;
  ref?: string;
}

const AGENT: { desk: DeskId; actor: string; action: string; ref: "SUB" | "BND" | null }[] = [
  { desk: "intake", actor: "Intake desk", action: "Parsed inbound email and classified Court / Fiduciary", ref: "SUB" },
  { desk: "compliance", actor: "Compliance desk", action: "Ran Treasury Circular 570 check — passed", ref: "SUB" },
  { desk: "submission", actor: "Submission desk", action: "Assembled contract package and checked capacity", ref: "SUB" },
  { desk: "drafting", actor: "Drafting desk", action: "Generated bond form and Power of Attorney", ref: "BND" },
  { desk: "renewals", actor: "Renewals desk", action: "Drafted continuation certificate and priced renewal", ref: "BND" },
  { desk: "client", actor: "Client desk", action: "Emailed executed bond and invoice to the client", ref: "SUB" },
  { desk: "books", actor: "Books desk", action: "Reconciled carrier statement — $0 variance", ref: null },
  { desk: "books", actor: "Books desk", action: "Recorded producer commission to the ledger", ref: "BND" },
  { desk: "books", actor: "Books desk", action: "Pushed issued bond to Applied Epic as a policy line", ref: "BND" },
  { desk: "compliance", actor: "Compliance desk", action: "Re-verified T-listing on 41 active federal bonds", ref: null },
  { desk: "client", actor: "Client desk", action: "Replied to a client status request", ref: "SUB" },
  { desk: "submission", actor: "Submission desk", action: "Submitted package to Liberty Mutual via Surety2000", ref: "SUB" },
  { desk: "renewals", actor: "Renewals desk", action: "Flagged a renewal exception — indemnity expiry", ref: "BND" },
  { desk: "intake", actor: "Intake desk", action: "Logged a web lead to HubSpot and pre-built a submission", ref: "SUB" },
];

const HUMAN: { actor: string; action: string; ref: "SUB" | "BND" | null }[] = [
  { actor: "Dana Okafor", action: "Confirmed carrier and premium", ref: "SUB" },
  { actor: "Dana Okafor", action: "Signed and issued the bond", ref: "BND" },
  { actor: "Dana Okafor", action: "Cleared a compliance block — approved RLI alternative", ref: "SUB" },
  { actor: "Marcus Reilly", action: "Prepared intake and proposed to a licensed producer", ref: "SUB" },
  { actor: "Dana Okafor", action: "Bulk-confirmed 18 clean renewals", ref: null },
];

const SYSTEM: { actor: string; action: string; ref: "SUB" | "BND" | null }[] = [
  { actor: "Shared form", action: "Submission received from a client", ref: "SUB" },
  { actor: "Applied Epic", action: "Two-way sync completed", ref: null },
  { actor: "HubSpot", action: "Deal moved to Won — commission written back", ref: null },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TODAY = new Date(2026, 5, 26);

function dayLabel(d: number) {
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  const dt = new Date(TODAY.getTime() - d * 86_400_000);
  return `${MONTHS[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`;
}

function timeLabel(withinDay: number) {
  const total = 18 * 60 - withinDay * 52; // 6:00 PM down to ~5 AM
  const h24 = Math.floor(total / 60);
  const m = total % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

function build(): ActivityEntry[] {
  const out: ActivityEntry[] = [];
  for (let i = 0; i < 84; i++) {
    const day = Math.floor(i / 14);
    const within = i % 14;
    const mod = i % 5;
    let kind: ActorKind, actor: string, action: string, desk: DeskId | undefined, ref: "SUB" | "BND" | null;
    if (mod === 2) {
      const h = HUMAN[(i * 3) % HUMAN.length];
      kind = "human"; actor = h.actor; action = h.action; desk = undefined; ref = h.ref;
    } else if (mod === 4 && i % 10 === 4) {
      const s = SYSTEM[(i * 2) % SYSTEM.length];
      kind = "system"; actor = s.actor; action = s.action; desk = undefined; ref = s.ref;
    } else {
      const a = AGENT[(i * 3) % AGENT.length];
      kind = "agent"; actor = a.actor; action = a.action; desk = a.desk; ref = a.ref;
    }
    out.push({
      id: `ACT-${10000 + i}`,
      day: dayLabel(day),
      time: timeLabel(within),
      actor,
      action,
      kind,
      desk,
      ref: ref === "SUB" ? `SUB-2026-${900 + i}` : ref === "BND" ? `BND-2025-${1000 + i}` : undefined,
    });
  }
  return out;
}

export const ACTIVITY: ActivityEntry[] = build();
