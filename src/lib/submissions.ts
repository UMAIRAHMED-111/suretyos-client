export type SubStage = "New" | "In review" | "Submitted" | "Approved" | "Issued";
export type SubSource = "Shared form" | "Email" | "AMS task" | "Web lead";

export interface SubField {
  label: string;
  value: string;
  mono?: boolean;
}
export interface SubDocument {
  id: string;
  name: string;
  kind: string;
  format: ".docx" | ".pdf";
  status: "Generated" | "Pending" | "Signed" | "Sent";
  updated: string;
}
export interface SubActivity {
  time: string;
  actor: string;
  action: string;
  kind: "agent" | "human" | "system";
}
export interface SubComm {
  time: string;
  direction: "out" | "in";
  channel: "Email";
  party: string;
  subject: string;
  preview: string;
}

export interface Submission {
  id: string;
  bondTypeId: string;
  bondTypeName: string;
  principal: string;
  obligee: string;
  penalSum: string;
  premium: string;
  stage: SubStage;
  source: SubSource;
  submittedBy: string;
  submittedAt: string;
  fields: SubField[];
  documents: SubDocument[];
  activity: SubActivity[];
  communications: SubComm[];
}

export const STAGES: SubStage[] = ["New", "In review", "Submitted", "Approved", "Issued"];

export const SUBMISSIONS: Submission[] = [
  {
    id: "SUB-2026-0901",
    bondTypeId: "probate-administrator",
    bondTypeName: "Probate Administrator Bond",
    principal: "Linda Vance",
    obligee: "Maricopa County Superior Court",
    penalSum: "$75,000",
    premium: "$375",
    stage: "New",
    source: "Shared form",
    submittedBy: "probate.clerk@vance-law.com",
    submittedAt: "Today, 8:42 AM",
    fields: [
      { label: "Bond type", value: "Probate Administrator Bond" },
      { label: "Principal (administrator)", value: "Linda Vance — individual" },
      { label: "Obligee (court)", value: "Maricopa County Superior Court" },
      { label: "Case number", value: "PB2026-00417", mono: true },
      { label: "Penal sum", value: "$75,000", mono: true },
      { label: "Estate value", value: "$74,500", mono: true },
      { label: "Effective date", value: "Mar 3, 2026" },
      { label: "Requestor email", value: "probate.clerk@vance-law.com" },
    ],
    documents: [
      { id: "d1", name: "Maricopa administrator bond (PB-101)", kind: "Bond form", format: ".docx", status: "Generated", updated: "8:43 AM" },
      { id: "d2", name: "Carrier Power of Attorney", kind: "POA", format: ".pdf", status: "Generated", updated: "8:43 AM" },
      { id: "d3", name: "Premium invoice", kind: "Invoice", format: ".docx", status: "Pending", updated: "—" },
    ],
    activity: [
      { time: "8:42 AM", actor: "Shared form", action: "Submitted by probate.clerk@vance-law.com (3-page form)", kind: "system" },
      { time: "8:42 AM", actor: "Intake desk", action: "Parsed & classified Court / Fiduciary", kind: "agent" },
      { time: "8:43 AM", actor: "Compliance desk", action: "Matched form PB-101 · no GAI required at this tier", kind: "agent" },
      { time: "8:43 AM", actor: "Drafting desk", action: "Generated bond + POA", kind: "agent" },
      { time: "8:43 AM", actor: "SuretyOS", action: "Queued confirm for a licensed producer", kind: "agent" },
    ],
    communications: [
      {
        time: "8:44 AM",
        direction: "out",
        channel: "Email",
        party: "probate.clerk@vance-law.com",
        subject: "We've received your administrator bond request",
        preview: "Thanks — we have your request for the Estate of Harold Vance and are preparing it now.",
      },
    ],
  },
  {
    id: "SUB-2026-0884",
    bondTypeId: "contract-pp",
    bondTypeName: "Contract Performance & Payment",
    principal: "Vanguard Builders LLC",
    obligee: "Mesa Unified School District",
    penalSum: "$1,200,000",
    premium: "$16,800",
    stage: "Submitted",
    source: "AMS task",
    submittedBy: "Marcus Reilly",
    submittedAt: "Today, 7:55 AM",
    fields: [
      { label: "Bond type", value: "Contract Performance & Payment" },
      { label: "Principal", value: "Vanguard Builders LLC — GC" },
      { label: "Obligee", value: "Mesa Unified School District (+ statutory)" },
      { label: "Carrier", value: "Liberty Mutual Surety" },
      { label: "Penal sum", value: "$1,200,000 × 2", mono: true },
      { label: "Premium", value: "$16,800", mono: true },
    ],
    documents: [
      { id: "d1", name: "Contract surety package", kind: "Package", format: ".pdf", status: "Sent", updated: "8:01 AM" },
    ],
    activity: [
      { time: "7:55 AM", actor: "AMS task", action: "Ingested from Applied Epic #EP-44120", kind: "system" },
      { time: "7:58 AM", actor: "Submission desk", action: "Assembled package · checked capacity", kind: "agent" },
      { time: "8:01 AM", actor: "Dana Okafor", action: "Confirmed carrier & sent to Liberty Mutual", kind: "human" },
    ],
    communications: [
      {
        time: "8:01 AM",
        direction: "out",
        channel: "Email",
        party: "Liberty Mutual Surety",
        subject: "P&P submission — Vanguard Builders / Mesa USD",
        preview: "Submitting the attached contract surety package for review via Surety2000.",
      },
    ],
  },
  {
    id: "SUB-2026-0907",
    bondTypeId: "contractor-license",
    bondTypeName: "Contractor License Bond",
    principal: "Sierra Mechanical Inc.",
    obligee: "AZ Registrar of Contractors",
    penalSum: "$25,000",
    premium: "$300",
    stage: "In review",
    source: "Shared form",
    submittedBy: "ops@sierramech.com",
    submittedAt: "Today, 9:05 AM",
    fields: [
      { label: "Bond type", value: "Contractor License Bond" },
      { label: "Principal", value: "Sierra Mechanical Inc." },
      { label: "Obligee", value: "AZ Registrar of Contractors" },
      { label: "Penal sum", value: "$25,000", mono: true },
      { label: "License class", value: "C-37 Plumbing" },
    ],
    documents: [
      { id: "d1", name: "License bond form (ROC-1)", kind: "Bond form", format: ".docx", status: "Generated", updated: "9:06 AM" },
    ],
    activity: [
      { time: "9:05 AM", actor: "Shared form", action: "Submitted by ops@sierramech.com", kind: "system" },
      { time: "9:06 AM", actor: "Intake desk", action: "Parsed & classified License & Permit", kind: "agent" },
      { time: "9:07 AM", actor: "Compliance desk", action: "Verifying license class & obligee form", kind: "agent" },
    ],
    communications: [],
  },
  {
    id: "SUB-2026-0892",
    bondTypeId: "notary",
    bondTypeName: "Notary Bond",
    principal: "Ridgeline Notary Services",
    obligee: "AZ Secretary of State",
    penalSum: "$5,000",
    premium: "$50",
    stage: "Issued",
    source: "Shared form",
    submittedBy: "admin@ridgelinenotary.com",
    submittedAt: "Yesterday, 4:20 PM",
    fields: [
      { label: "Bond type", value: "Notary Bond" },
      { label: "Principal", value: "Ridgeline Notary Services" },
      { label: "Obligee", value: "AZ Secretary of State" },
      { label: "Penal sum", value: "$5,000", mono: true },
    ],
    documents: [
      { id: "d1", name: "Notary bond form", kind: "Bond form", format: ".pdf", status: "Signed", updated: "Yesterday" },
      { id: "d2", name: "Premium invoice", kind: "Invoice", format: ".docx", status: "Sent", updated: "Yesterday" },
    ],
    activity: [
      { time: "4:20 PM", actor: "Shared form", action: "Submitted", kind: "system" },
      { time: "4:21 PM", actor: "Drafting desk", action: "Generated bond", kind: "agent" },
      { time: "4:35 PM", actor: "Dana Okafor", action: "Signed & issued", kind: "human" },
      { time: "4:36 PM", actor: "Books desk", action: "Pushed to Applied Epic · recorded commission", kind: "agent" },
    ],
    communications: [
      {
        time: "4:36 PM",
        direction: "out",
        channel: "Email",
        party: "admin@ridgelinenotary.com",
        subject: "Your notary bond is issued",
        preview: "Your executed notary bond and invoice are attached. Thank you for your business.",
      },
    ],
  },
  {
    id: "SUB-2026-0905",
    bondTypeId: "contract-pp",
    bondTypeName: "Contract Bid Bond",
    principal: "Cobalt Energy Co.",
    obligee: "City of Tempe",
    penalSum: "$80,000",
    premium: "$0",
    stage: "Approved",
    source: "Email",
    submittedBy: "estimating@cobaltenergy.com",
    submittedAt: "Today, 6:48 AM",
    fields: [
      { label: "Bond type", value: "Contract Bid Bond" },
      { label: "Principal", value: "Cobalt Energy Co." },
      { label: "Obligee", value: "City of Tempe" },
      { label: "Penal sum", value: "$80,000", mono: true },
    ],
    documents: [
      { id: "d1", name: "Bid bond form", kind: "Bond form", format: ".docx", status: "Generated", updated: "7:02 AM" },
    ],
    activity: [
      { time: "6:48 AM", actor: "Inbound email", action: "Parsed from estimating@cobaltenergy.com", kind: "system" },
      { time: "7:00 AM", actor: "Submission desk", action: "Routed to RLI · approved", kind: "agent" },
    ],
    communications: [],
  },
];

/* -------------------------------------------------------------------------- */
/*  The book — a deterministic multi-year agency book for search & filter      */
/* -------------------------------------------------------------------------- */

export interface SubRow {
  id: string;
  bondTypeId: string;
  bondTypeName: string;
  bondClass: string;
  principal: string;
  obligee: string;
  penalSum: string;
  penalSumNum: number;
  premium: string;
  stage: SubStage;
  source: SubSource;
  carrier: string;
  submittedBy: string;
  submittedAt: string;
  year: number;
}

const BOND_DEFS = [
  { id: "probate-administrator", name: "Probate Administrator Bond", cls: "Court · Fiduciary", rate: 0.005, sums: [25000, 50000, 75000, 100000, 150000] },
  { id: "probate-executor", name: "Probate Executor Bond", cls: "Court · Fiduciary", rate: 0.005, sums: [30000, 60000, 90000, 120000] },
  { id: "contract-pp", name: "Contract Performance & Payment", cls: "Contract", rate: 0.014, sums: [250000, 500000, 800000, 1200000, 2500000] },
  { id: "contract-pp", name: "Contract Bid Bond", cls: "Contract", rate: 0, sums: [50000, 80000, 150000, 300000] },
  { id: "contractor-license", name: "Contractor License Bond", cls: "License & Permit", rate: 0.012, sums: [15000, 25000, 50000] },
  { id: "notary", name: "Notary Bond", cls: "Notary", rate: 0.01, sums: [5000, 7500, 10000] },
  { id: "fidelity-dishonesty", name: "Employee Dishonesty Bond", cls: "Fidelity", rate: 0.008, sums: [25000, 50000, 100000] },
  { id: "contractor-license", name: "Motor Vehicle Dealer Bond", cls: "License & Permit", rate: 0.012, sums: [25000, 50000] },
  { id: "contractor-license", name: "Utility / Right-of-Way Bond", cls: "License & Permit", rate: 0.013, sums: [50000, 100000, 250000] },
];

const PRINCIPALS = [
  "Vanguard Builders LLC", "Sierra Mechanical Inc.", "Cobalt Energy Co.", "Ridgeline Notary Services",
  "Linda Vance", "Harborline Construction", "Mesa Ironworks LLC", "Copper State Electric",
  "Saguaro Plumbing Co.", "Desert Sky Roofing", "Pinnacle Concrete LLC", "Red Rock Excavation",
  "Sonoran Glass & Glazing", "Grand Canyon Paving", "Verde Valley HVAC", "Cactus Wren Notaries",
  "Tucson Steel Fabricators", "Phoenix Rising Drywall", "Agave Landscaping Inc.", "Black Mesa Electric",
  "Gila River Pipeline Co.", "Camelback Builders", "Yuma Mechanical Group", "Estrella Estates LLC",
  "Marion T. Holloway", "Carl R. Estevez", "Prescott Heritage Homes", "Flagstaff Forest Services",
  "Maricopa Solar Partners", "Salt River Demolition",
];

const OBLIGEES: Record<string, string[]> = {
  "Court · Fiduciary": ["Maricopa County Superior Court", "Pima County Superior Court", "Coconino County Superior Court"],
  Contract: ["Mesa Unified School District", "City of Tempe", "Arizona DOT", "City of Phoenix", "Pinal County"],
  "License & Permit": ["AZ Registrar of Contractors", "AZ Dept. of Transportation", "AZ Corporation Commission"],
  Notary: ["AZ Secretary of State"],
  Fidelity: ["Self-insured program"],
};

const CARRIERS = ["Liberty Mutual Surety", "Travelers", "CNA Surety", "Merchants Bonding", "RLI", "The Hartford"];
const ALL_SOURCES: SubSource[] = ["Shared form", "Email", "AMS task", "Web lead"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function slugEmail(name: string) {
  const base = name.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 14);
  return `${base}@example.com`;
}

function buildBook(): SubRow[] {
  const rows: SubRow[] = [];
  const COUNT = 78;
  for (let i = 0; i < COUNT; i++) {
    const def = BOND_DEFS[i % BOND_DEFS.length];
    const principal = PRINCIPALS[(i * 7) % PRINCIPALS.length];
    const obligees = OBLIGEES[def.cls];
    const obligee = obligees[i % obligees.length];
    const penalNum = def.sums[(i * 3) % def.sums.length];
    const premiumNum = Math.round(penalNum * def.rate);
    const year = 2026 - (i % 5);
    const month = i % 12;
    const day = (i % 27) + 1;
    const stage: SubStage =
      year === 2026 ? STAGES[i % STAGES.length] : "Issued";
    rows.push({
      id: `SUB-${year}-${1200 + i}`,
      bondTypeId: def.id,
      bondTypeName: def.name,
      bondClass: def.cls,
      principal,
      obligee,
      penalSum: usd.format(penalNum),
      penalSumNum: penalNum,
      premium: premiumNum ? usd.format(premiumNum) : "$0",
      stage,
      source: ALL_SOURCES[i % ALL_SOURCES.length],
      carrier: CARRIERS[i % CARRIERS.length],
      submittedBy: slugEmail(principal),
      submittedAt: `${MONTHS[month]} ${day}, ${year}`,
      year,
    });
  }
  return rows;
}

function richToRow(s: Submission): SubRow {
  const def = BOND_DEFS.find((d) => d.name === s.bondTypeName);
  return {
    id: s.id,
    bondTypeId: s.bondTypeId,
    bondTypeName: s.bondTypeName,
    bondClass: def?.cls ?? "Contract",
    principal: s.principal,
    obligee: s.obligee,
    penalSum: s.penalSum,
    penalSumNum: Number(s.penalSum.replace(/[^0-9]/g, "")),
    premium: s.premium,
    stage: s.stage,
    source: s.source,
    carrier: s.fields.find((f) => f.label === "Carrier")?.value ?? "—",
    submittedBy: s.submittedBy,
    submittedAt: s.submittedAt,
    year: 2026,
  };
}

/** Full searchable book: the 5 rich submissions + the generated history. */
export const BOOK: SubRow[] = [...SUBMISSIONS.map(richToRow), ...buildBook()];

export const BOND_CLASSES = ["Court · Fiduciary", "Contract", "License & Permit", "Notary", "Fidelity"];
export const SOURCES: SubSource[] = ALL_SOURCES;
export const YEARS = [2026, 2025, 2024, 2023, 2022];

/**
 * The submission a bond was issued from. The prototype has no FK between the two
 * books, so we resolve the closest real submission (same principal + bond type)
 * — guaranteeing the link opens a genuine submission detail, not a 404.
 */
export function findSubmissionForBond(
  principal: string,
  bondTypeName: string,
  bondClass: string,
): SubRow | undefined {
  return (
    BOOK.find((r) => r.principal === principal && r.bondTypeName === bondTypeName) ??
    BOOK.find((r) => r.principal === principal && r.bondClass === bondClass) ??
    BOOK.find((r) => r.principal === principal) ??
    BOOK.find((r) => r.bondClass === bondClass)
  );
}

export function getSubmission(id: string): Submission | undefined {
  const rich = SUBMISSIONS.find((s) => s.id === id);
  if (rich) return rich;
  const row = BOOK.find((r) => r.id === id);
  if (!row) return undefined;
  return synthesize(row);
}

/** Build a believable detail record for a generated book row. */
function synthesize(row: SubRow): Submission {
  const issued = row.stage === "Issued";
  const docs: SubDocument[] = [
    { id: "d1", name: `${row.bondTypeName} form`, kind: "Bond form", format: ".docx", status: issued ? "Signed" : "Generated", updated: row.submittedAt },
    { id: "d2", name: "Carrier Power of Attorney", kind: "POA", format: ".pdf", status: issued ? "Signed" : "Pending", updated: row.submittedAt },
  ];
  if (issued) docs.push({ id: "d3", name: "Premium invoice", kind: "Invoice", format: ".docx", status: "Sent", updated: row.submittedAt });

  const activity: SubActivity[] = [
    { time: row.submittedAt, actor: row.source, action: `Received via ${row.source.toLowerCase()}`, kind: "system" },
    { time: row.submittedAt, actor: "Intake desk", action: `Parsed & classified ${row.bondClass}`, kind: "agent" },
    { time: row.submittedAt, actor: "Drafting desk", action: "Generated bond + POA", kind: "agent" },
  ];
  if (issued) {
    activity.push({ time: row.submittedAt, actor: "Dana Okafor", action: "Signed & issued", kind: "human" });
    activity.push({ time: row.submittedAt, actor: "Books desk", action: "Pushed to Applied Epic · recorded commission", kind: "agent" });
  } else {
    activity.push({ time: row.submittedAt, actor: "SuretyOS", action: "Queued confirm for a licensed producer", kind: "agent" });
  }

  const communications: SubComm[] = issued
    ? [{ time: row.submittedAt, direction: "out", channel: "Email", party: row.submittedBy, subject: `Your ${row.bondTypeName.toLowerCase()} is issued`, preview: "Your executed bond and invoice are attached. Thank you for your business." }]
    : [];

  return {
    id: row.id,
    bondTypeId: row.bondTypeId,
    bondTypeName: row.bondTypeName,
    principal: row.principal,
    obligee: row.obligee,
    penalSum: row.penalSum,
    premium: row.premium,
    stage: row.stage,
    source: row.source,
    submittedBy: row.submittedBy,
    submittedAt: row.submittedAt,
    fields: [
      { label: "Bond type", value: row.bondTypeName },
      { label: "Principal", value: row.principal },
      { label: "Obligee", value: row.obligee },
      { label: "Carrier", value: row.carrier },
      { label: "Penal sum", value: row.penalSum, mono: true },
      { label: "Premium", value: row.premium, mono: true },
    ],
    documents: docs,
    activity,
    communications,
  };
}
