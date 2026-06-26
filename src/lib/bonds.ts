export type BondStatus = "Active" | "Renewing" | "Expired" | "Cancelled";

export interface BondRow {
  id: string;
  principal: string;
  bondTypeName: string;
  bondClass: string;
  penalSum: string;
  penalSumNum: number;
  carrier: string;
  status: BondStatus;
  effective: string;
  expiry: string;
  expiresInDays: number;
  year: number;
}

const PRINCIPALS = [
  "Vanguard Builders LLC", "Sierra Mechanical Inc.", "Cobalt Energy Co.", "Ridgeline Notary Services",
  "Harborline Construction", "Mesa Ironworks LLC", "Copper State Electric", "Saguaro Plumbing Co.",
  "Desert Sky Roofing", "Pinnacle Concrete LLC", "Red Rock Excavation", "Sonoran Glass & Glazing",
  "Grand Canyon Paving", "Verde Valley HVAC", "Tucson Steel Fabricators", "Phoenix Rising Drywall",
  "Agave Landscaping Inc.", "Black Mesa Electric", "Gila River Pipeline Co.", "Camelback Builders",
  "Yuma Mechanical Group", "Estrella Estates LLC", "Prescott Heritage Homes", "Salt River Demolition",
  "Marion T. Holloway", "Carl R. Estevez", "Robert J. Castellano", "Linda Vance",
];

const DEFS = [
  { name: "Contract Performance & Payment", cls: "Contract", rate: 0.014, sums: [250000, 500000, 800000, 1200000, 2500000] },
  { name: "Contractor License Bond", cls: "License & Permit", rate: 0.012, sums: [15000, 25000, 50000] },
  { name: "Probate Administrator Bond", cls: "Court · Fiduciary", rate: 0.005, sums: [25000, 50000, 75000, 100000, 150000] },
  { name: "Notary Bond", cls: "Notary", rate: 0.01, sums: [5000, 7500, 10000] },
  { name: "Employee Dishonesty Bond", cls: "Fidelity", rate: 0.008, sums: [25000, 50000, 100000] },
  { name: "Motor Vehicle Dealer Bond", cls: "License & Permit", rate: 0.012, sums: [25000, 50000] },
  { name: "Probate Executor Bond", cls: "Court · Fiduciary", rate: 0.005, sums: [30000, 60000, 90000] },
];

export const CARRIERS = ["Liberty Mutual Surety", "Travelers", "CNA Surety", "Merchants Bonding", "RLI", "The Hartford"];
export const BOND_STATUSES: BondStatus[] = ["Active", "Renewing", "Expired", "Cancelled"];
export const BOND_CLASSES = ["Court · Fiduciary", "Contract", "License & Permit", "Notary", "Fidelity"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const TODAY = new Date(2026, 5, 26); // fixed "today" for deterministic expiry math

function fmt(d: Date) {
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

const DAY = 86_400_000;

function build(): BondRow[] {
  const rows: BondRow[] = [];
  for (let i = 0; i < 96; i++) {
    const def = DEFS[i % DEFS.length];
    const principal = PRINCIPALS[(i * 5) % PRINCIPALS.length];
    const penalNum = def.sums[(i * 3) % def.sums.length];

    // Deterministic spread of "days until expiry" relative to TODAY:
    // ~23 bonds renewing (1–90d), a slice expired, the rest active.
    let days: number;
    if (i < 23) days = 4 + ((i * 4) % 86);
    else if (i % 6 === 0) days = -40 - ((i * 7) % 380);
    else days = 110 + ((i * 53) % 600);

    const exp = new Date(TODAY.getTime() + days * DAY);
    const eff = new Date(TODAY.getTime() + (days - 365) * DAY);

    let status: BondStatus;
    if (days < 0) status = i % 8 === 0 ? "Cancelled" : "Expired";
    else if (days <= 90) status = "Renewing";
    else status = "Active";

    rows.push({
      id: `BND-${eff.getFullYear()}-${1000 + i}`,
      principal,
      bondTypeName: def.name,
      bondClass: def.cls,
      penalSum: usd.format(penalNum),
      penalSumNum: penalNum,
      carrier: CARRIERS[i % CARRIERS.length],
      status,
      effective: fmt(eff),
      expiry: fmt(exp),
      expiresInDays: days,
      year: eff.getFullYear(),
    });
  }
  return rows;
}

export const BONDS: BondRow[] = build();

export function getBond(id: string): BondRow | undefined {
  return BONDS.find((b) => b.id === id);
}

export const LEDGER_STATS = {
  total: 1284,
  active: BONDS.filter((b) => b.status === "Active").length,
  renewing: BONDS.filter((b) => b.status === "Renewing").length,
  // Aggregate penal sum the agency currently has in force across the book.
  exposure: "$284.6M",
};
