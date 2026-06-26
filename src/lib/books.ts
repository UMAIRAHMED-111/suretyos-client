export interface CarrierStatement {
  carrier: string;
  slug: string;
  domain: string;
  period: string;
  statementTotal: string;
  invoicedTotal: string;
  variance: string;
  varianceNum: number;
  matched: number;
  total: number;
  status: "Reconciled" | "Exception";
  exception?: string;
}

export interface CommissionEntry {
  id: string;
  bondId: string;
  principal: string;
  bondTypeName: string;
  premium: string;
  rate: string;
  commission: string;
  commissionNum: number;
  date: string;
  status: "Posted" | "Pending";
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const CARRIER_DOMAINS: Record<string, string> = {
  "Liberty Mutual Surety": "libertymutual.com",
  Travelers: "travelers.com",
  "CNA Surety": "cna.com",
  "Merchants Bonding": "merchantsbonding.com",
  RLI: "rlicorp.com",
  "The Hartford": "thehartford.com",
};

/* ---- Carrier statement reconciliation ------------------------------------ */

const RAW: { carrier: string; total: number; lines: number; variance: number; exception?: string }[] = [
  { carrier: "Liberty Mutual Surety", total: 118400, lines: 38, variance: 0 },
  { carrier: "Travelers", total: 61750, lines: 47, variance: 1250, exception: "One $1,250 premium line has no matching invoice on file." },
  { carrier: "Merchants Bonding", total: 24300, lines: 62, variance: 0 },
  { carrier: "CNA Surety", total: 39800, lines: 21, variance: -480, exception: "A $480 commission adjustment from the carrier isn't yet booked." },
  { carrier: "RLI", total: 17900, lines: 14, variance: 0 },
  { carrier: "The Hartford", total: 28650, lines: 19, variance: 0 },
];

export const STATEMENTS: CarrierStatement[] = RAW.map((r) => {
  const matched = r.variance === 0 ? r.lines : r.lines - 1;
  return {
    carrier: r.carrier,
    slug: r.carrier.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    domain: CARRIER_DOMAINS[r.carrier],
    period: "February 2026",
    statementTotal: usd.format(r.total),
    invoicedTotal: usd.format(r.total - r.variance),
    variance: r.variance === 0 ? "$0" : (r.variance > 0 ? "+" : "−") + usd.format(Math.abs(r.variance)),
    varianceNum: r.variance,
    matched,
    total: r.lines,
    status: r.variance === 0 ? "Reconciled" : "Exception",
    exception: r.exception,
  };
});

/* ---- Commission ledger --------------------------------------------------- */

const PRINCIPALS = [
  "Vanguard Builders LLC", "Sierra Mechanical Inc.", "Cobalt Energy Co.", "Ridgeline Notary Services",
  "Harborline Construction", "Mesa Ironworks LLC", "Copper State Electric", "Saguaro Plumbing Co.",
  "Desert Sky Roofing", "Pinnacle Concrete LLC", "Linda Vance", "Camelback Builders",
];
const TYPES = ["Contract Performance & Payment", "Contractor License Bond", "Probate Administrator Bond", "Notary Bond"];
const MONTHS = ["Feb", "Feb", "Feb", "Jan"];

export const COMMISSIONS: CommissionEntry[] = Array.from({ length: 14 }, (_, i) => {
  const premium = [375, 16800, 300, 50, 3750, 1425, 900, 240][i % 8] * (1 + (i % 3));
  const rate = [0.3, 0.32, 0.28, 0.3, 0.35][i % 5];
  const commission = Math.round(premium * rate);
  return {
    id: `COM-2026-${300 + i}`,
    bondId: `BND-2026-${1000 + i * 3}`,
    principal: PRINCIPALS[(i * 5) % PRINCIPALS.length],
    bondTypeName: TYPES[i % TYPES.length],
    premium: usd.format(premium),
    rate: `${Math.round(rate * 100)}%`,
    commission: usd.format(commission),
    commissionNum: commission,
    date: `${MONTHS[i % MONTHS.length]} ${(i % 27) + 1}, 2026`,
    status: i % 6 === 1 ? "Pending" : "Posted",
  };
});

/* ---- Summary ------------------------------------------------------------- */

const premiumBooked = RAW.reduce((n, r) => n + r.total, 0);
const commissionEarned = COMMISSIONS.reduce((n, c) => n + c.commissionNum, 0);

export const BOOKS_SUMMARY = {
  premiumBooked: usd.format(premiumBooked),
  commissionEarned: usd.format(commissionEarned * 4), // period-to-date estimate
  exceptions: STATEMENTS.filter((s) => s.status === "Exception").length,
  statementsReconciled: `${STATEMENTS.filter((s) => s.status === "Reconciled").length}/${STATEMENTS.length}`,
};

/* ---- Statement detail (line items) --------------------------------------- */

export interface StatementLine {
  id: string;
  bondId: string;
  principal: string;
  premium: string;
  premiumNum: number;
  status: "Matched" | "Unmatched";
  invoiceId?: string;
  note?: string;
}

export function getStatement(slug: string): CarrierStatement | undefined {
  return STATEMENTS.find((s) => s.slug === slug);
}

const LINE_PREMIUMS = [375, 1425, 3750, 900, 240, 16800, 50, 300, 1200, 640];

export function getStatementLines(slug: string): StatementLine[] {
  const s = getStatement(slug);
  if (!s) return [];
  const unmatched = s.total - s.matched;
  return Array.from({ length: s.total }, (_, i) => {
    const isUnmatched = i < unmatched;
    const premiumNum = isUnmatched
      ? Math.abs(s.varianceNum)
      : LINE_PREMIUMS[(i * 3) % LINE_PREMIUMS.length] * (1 + (i % 3));
    return {
      id: `LN-${i + 1}`,
      bondId: `BND-2025-${1100 + i}`,
      principal: PRINCIPALS[(i * 7) % PRINCIPALS.length],
      premium: usd.format(premiumNum),
      premiumNum,
      status: isUnmatched ? "Unmatched" : "Matched",
      invoiceId: isUnmatched ? undefined : `INV-2026-${2000 + i}`,
      note: isUnmatched ? s.exception : undefined,
    };
  });
}
