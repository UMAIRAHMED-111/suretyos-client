import type { DeskId } from "./desks";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type Confidence = "high" | "medium" | "review";
export type CheckKind = "pass" | "warn" | "block";
export type ProvenanceKind = "email" | "ams" | "schedule" | "web" | "portal";

export interface ValidationCheck {
  kind: CheckKind;
  label: string;
}

export interface ParsedField {
  label: string;
  value: string;
  /** Render in mono (IDs, case numbers, penal sums). */
  mono?: boolean;
}

export interface DiffRow {
  label: string;
  from?: string;
  to: string;
}

export interface AuditEntry {
  time: string;
  actor: string;
  action: string;
}

export interface Provenance {
  kind: ProvenanceKind;
  label: string;
  detail?: string;
}

export interface Proposal {
  id: string;
  desk: DeskId;
  confidence: Confidence;
  /** Time pressure, e.g. "Expires in 11 days". */
  urgency?: string;
  /** A hard blocker the human must clear before binding. */
  blocked?: boolean;
  /** Outcome-language headline. */
  headline: string;
  /** Plain-English summary of work already completed (2–4 lines). */
  did: string[];
  bondId?: string;
  amountLabel?: string;
  amountValue?: string;
  fields: ParsedField[];
  diff?: DiffRow[];
  checks: ValidationCheck[];
  provenance: Provenance;
  links?: { label: string; value: string }[];
  /** Confirm-pill label — the bind action in outcome language. */
  confirmLabel: string;
  /** Resolution copy after confirm, used in the toast + handled strip. */
  resolvedLabel: string;
  /** Optional context note shown above the validation strip. */
  note?: string;
}

export interface HandledItem {
  id: string;
  desk: DeskId;
  time: string;
  summary: string;
}

/* -------------------------------------------------------------------------- */
/*  Agency + user (seed: Keystone Surety Partners)                            */
/* -------------------------------------------------------------------------- */

export const AGENCY = {
  name: "Keystone Surety Partners",
  activeBonds: 1284,
};

export const CURRENT_USER = {
  name: "Dana Okafor",
  role: "Licensed Producer",
  license: "AZ-P&C #4471902",
  initials: "DO",
  canBind: true,
};

/* -------------------------------------------------------------------------- */
/*  Today's leverage summary                                                  */
/* -------------------------------------------------------------------------- */

export const TODAY = {
  handled: 14,
  needsYou: 4,
  premiumIssued: "$8,125",
  bondsIssued: 3,
};

/* -------------------------------------------------------------------------- */
/*  Per-desk open counts (left rail)                                          */
/* -------------------------------------------------------------------------- */

export const DESK_COUNTS: Partial<Record<DeskId, number>> = {
  intake: 1,
  submission: 1,
  renewals: 5,
  compliance: 1,
  client: 1,
  books: 1,
};

/* -------------------------------------------------------------------------- */
/*  Renewals batch banner (Use Case 3)                                        */
/* -------------------------------------------------------------------------- */

export const RENEWAL_BATCH = {
  window: 90,
  total: 23,
  prepared: 18,
  exceptions: 5,
  premiumAtStake: "$61,400",
  cleanPremium: "$48,950",
};

/* -------------------------------------------------------------------------- */
/*  The work feed — proposals awaiting confirm                                */
/* -------------------------------------------------------------------------- */

export const PROPOSALS: Proposal[] = [
  {
    id: "SUB-2026-0901",
    desk: "intake",
    confidence: "high",
    headline: "Issue a $75,000 administrator's bond — Estate of Harold Vance",
    did: [
      "Parsed the paralegal's email and classified this as a Court / Fiduciary administrator bond.",
      "Extracted the obligee, principal, penal sum and case number, and opened submission SUB-2026-0901.",
      "Matched the Maricopa County Superior Court approved form on file — no GAI required at this principal tier.",
    ],
    amountLabel: "Penal sum",
    amountValue: "$75,000",
    fields: [
      { label: "Bond class", value: "Court · Fiduciary (Administrator)" },
      { label: "Principal", value: "Linda Vance — individual" },
      { label: "Obligee", value: "Maricopa County Superior Court" },
      { label: "Case number", value: "PB2026-00417", mono: true },
      { label: "Penal sum", value: "$75,000", mono: true },
      { label: "Premium @ 0.5%", value: "$375", mono: true },
    ],
    checks: [
      { kind: "pass", label: "County-approved form matched (PB-101)" },
      { kind: "pass", label: "Penal sum within fiduciary band" },
      { kind: "pass", label: "No GAI required at this tier" },
    ],
    provenance: {
      kind: "email",
      label: "Email · probate.clerk@vance-law.com",
      detail:
        "“We need a $75,000 administrator's bond for the Estate of Harold Vance, Maricopa County Superior Court, case PB2026-00417.”",
    },
    links: [
      { label: "Principal", value: "PRN-1182" },
      { label: "Obligee", value: "OBL-309" },
    ],
    confirmLabel: "Confirm parsed details",
    resolvedLabel: "Court bond details confirmed — routed to Submission",
  },
  {
    id: "SUB-2026-0884",
    desk: "submission",
    confidence: "high",
    urgency: "Bid award in 6 days",
    headline:
      "Submit P&P bonds to Liberty Mutual — Vanguard Builders, $1.2M public school",
    did: [
      "Detected a public-works project → Little Miller Act applies; structured a dual-obligee bond (school district + statutory).",
      "Pulled Vanguard's current GAI (GAI-1182) and assembled the contract package — WIP, financials and bid result.",
      "Checked Liberty Mutual appetite and Vanguard's capacity: $1.2M against $5M single / $12M aggregate — within limits.",
    ],
    amountLabel: "Performance + Payment",
    amountValue: "$1.2M each",
    fields: [
      { label: "Bond class", value: "Contract · Performance & Payment" },
      { label: "Principal", value: "Vanguard Builders LLC — GC" },
      { label: "Obligee", value: "Mesa Unified School District (+ statutory)" },
      { label: "Carrier", value: "Liberty Mutual Surety" },
      { label: "Penal sum", value: "$1,200,000 × 2", mono: true },
      { label: "Premium @ 1.4%", value: "$16,800", mono: true },
      { label: "Capacity used", value: "$1.2M / $5M single", mono: true },
    ],
    checks: [
      { kind: "pass", label: "Little Miller Act structure applied" },
      { kind: "pass", label: "GAI-1182 current & on file" },
      { kind: "pass", label: "Within single & aggregate limits" },
      { kind: "warn", label: "Bid result attached — verify final contract sum" },
    ],
    provenance: {
      kind: "ams",
      label: "AMS task · Applied Epic #EP-44120",
      detail: "Existing principal renewal-eligible · routed from Vanguard account.",
    },
    links: [
      { label: "Principal", value: "PRN-1147" },
      { label: "Submission", value: "SUB-2026-0884" },
      { label: "Indemnity", value: "GAI-1182" },
    ],
    confirmLabel: "Confirm carrier & send package",
    resolvedLabel: "Package submitted to Liberty Mutual — tracking opened",
    note: "Carrier underwrites the risk. SuretyOS prepares and submits.",
  },
  {
    id: "REN-2026-0233",
    desk: "renewals",
    confidence: "review",
    urgency: "Renews in 11 days",
    blocked: true,
    headline:
      "Indemnity expires before the renewed term — Sierra Mechanical P&P",
    did: [
      "Drafted the continuation certificate and computed renewal premium $3,750 at 1.5% on the Travelers form.",
      "Caught that Sierra Mechanical's GAI lapses 4 days before the renewed term begins — a binding blocker.",
      "Drafted a GAI refresh request to the indemnitors and queued it on the Client Desk, pending your confirm.",
    ],
    bondId: "BND-2025-0337",
    amountLabel: "Renewal premium",
    amountValue: "$3,750",
    fields: [
      { label: "Bond", value: "BND-2025-0337 · Performance", mono: true },
      { label: "Principal", value: "Sierra Mechanical Inc. — sub" },
      { label: "Carrier", value: "Travelers" },
      { label: "Renewed term", value: "Mar 1, 2026 → Mar 1, 2027" },
      { label: "Renewal premium", value: "$3,750", mono: true },
      { label: "GAI expires", value: "Feb 25, 2026", mono: true },
    ],
    checks: [
      { kind: "pass", label: "Continuation cert drafted (Travelers S-2104)" },
      { kind: "pass", label: "Obligee & form matched on file" },
      { kind: "block", label: "Indemnity (GAI-1209) expires before term start" },
    ],
    provenance: {
      kind: "schedule",
      label: "Renewal schedule · anniversary watch",
      detail: "1 of 5 exceptions in the 90-day renewal window.",
    },
    links: [
      { label: "Bond", value: "BND-2025-0337" },
      { label: "Indemnity", value: "GAI-1209" },
    ],
    confirmLabel: "Confirm & send GAI refresh",
    resolvedLabel: "GAI refresh requested — renewal held until indemnity clears",
  },
  {
    id: "SUB-2026-0907",
    desk: "compliance",
    confidence: "high",
    blocked: true,
    headline:
      "Blocked: proposed carrier is not T-listed for this federal bond",
    did: [
      "Flagged a $500,000 federal performance bond naming a carrier below its Treasury Circular 570 underwriting limit.",
      "A non-T-listed carrier on a federal bond is invalid — held the submission before it could be sent.",
      "Proposed a compliant alternative — RLI, T-listed with a $9.4M underwriting limit — and re-priced at the same class rate.",
    ],
    amountLabel: "Penal sum",
    amountValue: "$500,000",
    fields: [
      { label: "Bond class", value: "Contract · Federal Performance" },
      { label: "Principal", value: "Cobalt Energy Co." },
      { label: "Obligee", value: "U.S. Dept. of the Interior — BLM" },
      { label: "Penal sum", value: "$500,000", mono: true },
      { label: "Blocked carrier", value: "Merchants — limit $250,000", mono: true },
      { label: "Proposed carrier", value: "RLI — limit $9,400,000", mono: true },
    ],
    diff: [
      { label: "Carrier", from: "Merchants Bonding", to: "RLI Surety" },
      { label: "Treasury limit", from: "$250,000 (short)", to: "$9,400,000 (clears)" },
    ],
    checks: [
      { kind: "block", label: "Carrier not T-listed at required limit (Circular 570)" },
      { kind: "pass", label: "RLI T-listed — limit ≥ penal sum" },
      { kind: "pass", label: "Same published class rate — no premium change" },
    ],
    provenance: {
      kind: "portal",
      label: "Submission intake · federal project",
      detail: "Treasury Circular 570 check ran automatically at intake.",
    },
    links: [{ label: "Principal", value: "PRN-1206" }],
    confirmLabel: "Approve RLI & clear block",
    resolvedLabel: "Re-routed to RLI — federal bond now compliant",
    note: "SuretyOS prepares and proposes. A licensed producer binds. Always.",
  },
  {
    id: "REC-2026-0418",
    desk: "books",
    confidence: "review",
    headline: "Reconcile Travelers statement exception — $1,250 unmatched",
    did: [
      "Matched the Travelers monthly statement against 47 invoices.",
      "Found one unmatched line — a $1,250 premium with no invoice on file.",
      "Proposed booking it to the Vanguard renewal; confirm the source of truth.",
    ],
    amountLabel: "Variance",
    amountValue: "$1,250",
    fields: [
      { label: "Carrier", value: "Travelers" },
      { label: "Statement", value: "February 2026" },
      { label: "Unmatched line", value: "$1,250", mono: true },
      { label: "Proposed booking", value: "Vanguard renewal premium" },
    ],
    checks: [
      { kind: "pass", label: "46 of 47 lines matched automatically" },
      { kind: "warn", label: "1 line unmatched — needs a booking decision" },
    ],
    provenance: { kind: "ams", label: "Books · Travelers statement import" },
    confirmLabel: "Confirm reconciliation",
    resolvedLabel: "Reconciliation booked — Travelers statement cleared",
  },
  {
    id: "CLT-2026-0221",
    desk: "client",
    confidence: "high",
    headline: "Send renewal reminder to Vanguard Builders — 3 bonds, 41 days out",
    did: [
      "Drafted a renewal reminder for Vanguard's 3 bonds due in 41 days.",
      "Attached the continuation terms and the recomputed premiums.",
      "Held it for your confirm — it's an outbound client touch.",
    ],
    fields: [
      { label: "To", value: "ap@vanguardbuilders.com" },
      { label: "Bonds", value: "3 renewing" },
      { label: "Window", value: "41 days" },
    ],
    checks: [
      { kind: "pass", label: "Continuation terms attached" },
      { kind: "pass", label: "Premiums recomputed at class rate" },
    ],
    provenance: { kind: "schedule", label: "Client desk · renewal outreach" },
    confirmLabel: "Confirm & send",
    resolvedLabel: "Renewal reminder sent to Vanguard Builders",
  },
];

/* -------------------------------------------------------------------------- */
/*  Audit trail (shared, chronological) — shown in the context pane           */
/* -------------------------------------------------------------------------- */

export const AUDIT_BY_PROPOSAL: Record<string, AuditEntry[]> = {
  "SUB-2026-0901": [
    { time: "08:42", actor: "Intake desk", action: "Email received & parsed" },
    { time: "08:42", actor: "Intake desk", action: "Classified Court / Fiduciary" },
    { time: "08:43", actor: "Compliance desk", action: "Form PB-101 matched, no GAI" },
    { time: "08:43", actor: "SuretyOS", action: "Proposal queued for Dana" },
  ],
  "SUB-2026-0884": [
    { time: "07:55", actor: "Intake desk", action: "AMS task ingested from Epic" },
    { time: "07:56", actor: "Compliance desk", action: "Little Miller Act detected" },
    { time: "07:58", actor: "Submission desk", action: "Package assembled, capacity checked" },
    { time: "07:59", actor: "SuretyOS", action: "Proposal queued for Dana" },
  ],
  "REN-2026-0233": [
    { time: "06:10", actor: "Renewals desk", action: "Anniversary watch fired" },
    { time: "06:11", actor: "Drafting desk", action: "Continuation cert drafted" },
    { time: "06:11", actor: "Compliance desk", action: "GAI expiry conflict flagged" },
    { time: "06:12", actor: "Client desk", action: "GAI refresh draft prepared" },
  ],
  "SUB-2026-0907": [
    { time: "09:18", actor: "Intake desk", action: "Federal project submission opened" },
    { time: "09:18", actor: "Compliance desk", action: "Circular 570 check failed" },
    { time: "09:19", actor: "Compliance desk", action: "Submission held — block raised" },
    { time: "09:19", actor: "Submission desk", action: "RLI alternative proposed" },
  ],
};

/* -------------------------------------------------------------------------- */
/*  "Already handled" — low-risk work completed with zero human touch         */
/* -------------------------------------------------------------------------- */

export const HANDLED_ITEMS: HandledItem[] = [
  {
    id: "h1",
    desk: "client",
    time: "09:31",
    summary:
      "Replied to status request from Ridgeline Notary — bond active through Aug 2026.",
  },
  {
    id: "h2",
    desk: "books",
    time: "09:14",
    summary: "Reconciled Travelers statement to 6 invoices — $0 variance.",
  },
  {
    id: "h3",
    desk: "drafting",
    time: "08:58",
    summary: "Filed executed continuation certificate for BND-2024-1190 to Epic.",
  },
  {
    id: "h4",
    desk: "client",
    time: "08:47",
    summary: "Sent renewal invoice to Cobalt Energy — $1,425, due Net 30.",
  },
  {
    id: "h5",
    desk: "books",
    time: "08:39",
    summary: "Pushed 3 newly issued bonds to Applied Epic as policy lines.",
  },
  {
    id: "h6",
    desk: "intake",
    time: "08:22",
    summary: "Logged 2 inbound web leads to HubSpot and pre-built submission shells.",
  },
  {
    id: "h7",
    desk: "renewals",
    time: "07:50",
    summary: "Drafted 18 clean continuation certificates for the 90-day window.",
  },
  {
    id: "h8",
    desk: "compliance",
    time: "07:33",
    summary: "Re-verified T-listing on 41 active federal bonds — all current.",
  },
  {
    id: "h9",
    desk: "client",
    time: "07:11",
    summary: "Chased 4 outstanding financials for Q1 contract reviews.",
  },
  {
    id: "h10",
    desk: "books",
    time: "06:54",
    summary: "Recorded commission on 3 bound bonds — $2,031 to the ledger.",
  },
  {
    id: "h11",
    desk: "drafting",
    time: "06:40",
    summary: "Generated POA packets for today's two pending issuances.",
  },
  {
    id: "h12",
    desk: "intake",
    time: "06:28",
    summary: "Classified 5 overnight emails; 3 renewals, 2 new requests.",
  },
  {
    id: "h13",
    desk: "client",
    time: "06:15",
    summary: "Confirmed delivery of 2 executed bonds to obligees.",
  },
  {
    id: "h14",
    desk: "books",
    time: "06:02",
    summary: "Synced overnight Epic account changes — 1 conflict escalated.",
  },
];
