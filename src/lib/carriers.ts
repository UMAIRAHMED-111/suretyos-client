import { BONDS } from "./bonds";

export type CarrierStatus = "Active" | "Reconnect" | "Onboarding";

export interface Carrier {
  id: string;
  name: string;
  domain: string;
  status: CarrierStatus;
  /** Identity & financial strength */
  naic: string;
  amBest: string;
  treasuryListed: boolean;
  /** Underwriting capacity */
  singleLimit: string;
  aggregateLimit: string;
  /** Money & rails */
  commissionRate: number;
  rail: string;
  /** Appetite */
  appetite: string[];
  states: string;
  instantIssue?: string;
  /** Relationship */
  underwriter: string;
  underwriterEmail: string;
  phone: string;
  since: number;
}

export const CARRIER_CLASSES = ["Court · Fiduciary", "Contract", "License & Permit", "Notary", "Fidelity"];
export const CARRIER_RAILS = ["Surety2000", "Tinubu", "Bond-Pro", "Direct carrier portal", "eDelivery"];

export const CARRIERS_SEED: Carrier[] = [
  {
    id: "liberty-mutual-surety",
    name: "Liberty Mutual Surety",
    domain: "libertymutual.com",
    status: "Active",
    naic: "23043",
    amBest: "A (Excellent)",
    treasuryListed: true,
    singleLimit: "$5M",
    aggregateLimit: "$12M",
    commissionRate: 30,
    rail: "Surety2000",
    appetite: ["Contract", "License & Permit"],
    states: "All 50 states",
    underwriter: "Janet Pearce",
    underwriterEmail: "janet.pearce@libertymutual.com",
    phone: "(312) 555-0143",
    since: 2014,
  },
  {
    id: "travelers",
    name: "Travelers",
    domain: "travelers.com",
    status: "Active",
    naic: "31194",
    amBest: "A++ (Superior)",
    treasuryListed: true,
    singleLimit: "$10M",
    aggregateLimit: "$25M",
    commissionRate: 30,
    rail: "Surety2000",
    appetite: ["Court · Fiduciary", "License & Permit", "Contract"],
    states: "All 50 states",
    underwriter: "Marcus Bell",
    underwriterEmail: "mbell@travelers.com",
    phone: "(860) 555-0190",
    since: 2012,
  },
  {
    id: "cna-surety",
    name: "CNA Surety",
    domain: "cna.com",
    status: "Active",
    naic: "40444",
    amBest: "A (Excellent)",
    treasuryListed: true,
    singleLimit: "$3M",
    aggregateLimit: "$8M",
    commissionRate: 25,
    rail: "Tinubu",
    appetite: ["Contract", "Fidelity"],
    states: "AZ, CA, NV, NM, TX, CO, UT",
    underwriter: "Priya Nair",
    underwriterEmail: "priya.nair@cna.com",
    phone: "(312) 555-0177",
    since: 2018,
  },
  {
    id: "merchants-bonding",
    name: "Merchants Bonding",
    domain: "merchantsbonding.com",
    status: "Active",
    naic: "14494",
    amBest: "A (Excellent)",
    treasuryListed: true,
    singleLimit: "$1.5M",
    aggregateLimit: "$5M",
    commissionRate: 30,
    rail: "Direct carrier portal",
    appetite: ["Court · Fiduciary", "License & Permit", "Notary"],
    states: "All 50 states",
    instantIssue: "Instant issue under $100,000",
    underwriter: "Dale Whitmore",
    underwriterEmail: "dwhitmore@merchantsbonding.com",
    phone: "(515) 555-0162",
    since: 2016,
  },
  {
    id: "rli",
    name: "RLI",
    domain: "rlicorp.com",
    status: "Reconnect",
    naic: "13056",
    amBest: "A+ (Superior)",
    treasuryListed: true,
    singleLimit: "$2M",
    aggregateLimit: "$6M",
    commissionRate: 30,
    rail: "Surety2000",
    appetite: ["License & Permit", "Notary", "Court · Fiduciary"],
    states: "All 50 states",
    instantIssue: "Instant issue under $50,000",
    underwriter: "Sofia Reyes",
    underwriterEmail: "sofia.reyes@rlicorp.com",
    phone: "(309) 555-0118",
    since: 2019,
  },
  {
    id: "the-hartford",
    name: "The Hartford",
    domain: "thehartford.com",
    status: "Onboarding",
    naic: "19682",
    amBest: "A+ (Superior)",
    treasuryListed: true,
    singleLimit: "$4M",
    aggregateLimit: "$10M",
    commissionRate: 27.5,
    rail: "eDelivery",
    appetite: ["Contract", "Fidelity"],
    states: "All 50 states",
    underwriter: "Owen Frasier",
    underwriterEmail: "owen.frasier@thehartford.com",
    phone: "(860) 555-0205",
    since: 2025,
  },
];

export function getCarrier(id: string): Carrier | undefined {
  return CARRIERS_SEED.find((c) => c.id === id);
}

/** Live book figures for a carrier, computed from the bond ledger. */
export function getCarrierStats(name: string): { bondsInForce: number; exposure: string; exposureNum: number } {
  let bondsInForce = 0;
  let exposureNum = 0;
  for (const b of BONDS) {
    if (b.carrier !== name) continue;
    if (b.status === "Active" || b.status === "Renewing") {
      bondsInForce++;
      exposureNum += b.penalSumNum;
    }
  }
  const exposure =
    exposureNum >= 1_000_000
      ? `$${(exposureNum / 1_000_000).toFixed(1)}M`
      : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(exposureNum);
  return { bondsInForce, exposure, exposureNum };
}

/** The carrier-specific SOP — how the agency submits to and works this market. */
export function getCarrierSop(c: Carrier): { title: string; summary: string; body: string } {
  const apps = c.appetite.join(", ");
  const instant = c.instantIssue
    ? `\n\n${c.instantIssue}. Eligible requests are bound straight from the workflow without a manual referral — SuretyOS still stops for a licensed producer's confirm before issuance.`
    : "";
  return {
    title: `${c.name} — carrier operating procedure`,
    summary: `How Keystone submits to ${c.name}, what they take, and where a referral or a producer confirm is required.`,
    body: `${c.name} (NAIC ${c.naic}) is ${c.treasuryListed ? "Treasury-listed (Circular 570)" : "not Treasury-listed"} and rated ${c.amBest} by AM Best. Their appetite with us is ${apps}, written up to ${c.singleLimit} on a single bond and ${c.aggregateLimit} aggregate per principal.

1. Appetite check. Before routing here, confirm the bond class is in appetite (${apps}) and the penal sum clears the ${c.singleLimit} single / ${c.aggregateLimit} aggregate limits. On federal bonds, SuretyOS verifies the carrier against the Treasury list and its underwriting limit automatically.

2. Submission. Send the package over ${c.rail}. Standard turnaround is one to two business days; bid bonds and small license bonds are usually same-day.${instant}

3. Underwriting. Anything above the single limit, or outside appetite, is referred to the assigned underwriter (${c.underwriter}, ${c.underwriterEmail}) before binding. Attach the GAI and financials for contract accounts over $250,000.

4. Issuance & money. Commission is ${c.commissionRate}% of premium. On issuance, SuretyOS records the bond, posts the commission to the books, and reconciles it against this carrier's monthly statement.

5. Escalation. For declines, capacity disputes or rush requests, call the underwriting desk at ${c.phone}. If the carrier connection shows "Reconnect", refresh the integration token before submitting.`,
  };
}
