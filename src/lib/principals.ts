import { BONDS } from "./bonds";

export type Gai = "On file" | "Not required" | "Expiring";

/**
 * The legal structure of the obligor. This drives indemnity: multi-individual
 * structures (a law firm's partners, a guardian's co-fiduciaries) require a GAI
 * signed by every individual, not just the entity.
 */
export type PrincipalType =
  | "Individual"
  | "Company"
  | "Multi-individual law firm"
  | "Professional guardian"
  | "Multi-individual professional guardian";

export const PRINCIPAL_TYPES: PrincipalType[] = [
  "Individual",
  "Company",
  "Multi-individual law firm",
  "Professional guardian",
  "Multi-individual professional guardian",
];

/** Is this structure a natural person (or people), vs. a business entity? */
export function isIndividualType(t: PrincipalType): boolean {
  return t !== "Company" && t !== "Multi-individual law firm";
}
/** Does this structure carry more than one indemnitor by nature? */
export function isMultiIndividual(t: PrincipalType): boolean {
  return t.startsWith("Multi-individual");
}

export interface PrincipalRow {
  name: string;
  slug: string;
  type: PrincipalType;
  /** Number of individuals/entities on the indemnity agreement. */
  indemnitors: number;
  bondCount: number;
  exposure: string;
  exposureNum: number;
  primaryClass: string;
  gai: Gai;
  creditTier: "A" | "B" | "C";
  since: number;
}

export function getPrincipal(slug: string): PrincipalRow | undefined {
  return PRINCIPALS.find((p) => p.slug === slug);
}

const INDIVIDUALS = new Set(["Marion T. Holloway", "Carl R. Estevez", "Robert J. Castellano", "Linda Vance"]);
// Hand-set the fiduciary individuals to surface the full range of structures.
const TYPE_OVERRIDES: Record<string, PrincipalType> = {
  "Marion T. Holloway": "Professional guardian",
  "Robert J. Castellano": "Multi-individual professional guardian",
  "Carl R. Estevez": "Individual",
  "Linda Vance": "Individual",
};
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const TIERS = ["A", "A", "B", "A", "B", "C"] as const;

function classifyType(name: string, primaryClass: string): PrincipalType {
  if (TYPE_OVERRIDES[name]) return TYPE_OVERRIDES[name];
  if (INDIVIDUALS.has(name)) return "Individual";
  // A company whose book is mostly court/fiduciary work reads as a firm that
  // administers estates — i.e. a multi-partner law firm.
  if (primaryClass === "Court · Fiduciary") return "Multi-individual law firm";
  return "Company";
}

function indemnitorsFor(type: PrincipalType, i: number): number {
  switch (type) {
    case "Individual": return 1;
    case "Professional guardian": return 1;
    case "Company": return 2;
    case "Multi-individual law firm": return 3 + (i % 3);
    case "Multi-individual professional guardian": return 2 + (i % 2);
  }
}

function build(): PrincipalRow[] {
  const map = new Map<string, { name: string; bondCount: number; exposureNum: number; classes: Record<string, number> }>();
  for (const b of BONDS) {
    const e = map.get(b.principal) ?? { name: b.principal, bondCount: 0, exposureNum: 0, classes: {} };
    e.bondCount++;
    if (b.status === "Active" || b.status === "Renewing") e.exposureNum += b.penalSumNum;
    e.classes[b.bondClass] = (e.classes[b.bondClass] ?? 0) + 1;
    map.set(b.principal, e);
  }
  return Array.from(map.values())
    .sort((a, b) => b.exposureNum - a.exposureNum)
    .map((e, i) => {
      const primaryClass = Object.entries(e.classes).sort((a, b) => b[1] - a[1])[0][0];
      const type = classifyType(e.name, primaryClass);
      // Multi-individual structures need indemnity even outside contract work.
      const multi = isMultiIndividual(type);
      const gai: Gai =
        primaryClass === "Contract" || multi
          ? i % 7 === 1
            ? "Expiring"
            : "On file"
          : "Not required";
      return {
        name: e.name,
        slug: e.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        type,
        indemnitors: indemnitorsFor(type, i),
        bondCount: e.bondCount,
        exposure: usd.format(e.exposureNum),
        exposureNum: e.exposureNum,
        primaryClass,
        gai,
        creditTier: TIERS[i % TIERS.length],
        since: 2024 - (i % 6),
      };
    });
}

export const PRINCIPALS: PrincipalRow[] = build();
export const PRINCIPAL_CLASSES = ["Court · Fiduciary", "Contract", "License & Permit", "Notary", "Fidelity"];
