import { BONDS } from "./bonds";

export interface RenewalEvent {
  id: string;
  bondId: string;
  principal: string;
  bondTypeName: string;
  carrier: string;
  expiry: string;
  expiresInDays: number;
  premium: string;
  window: 30 | 60 | 90;
  clean: boolean;
  exception?: string;
}

const RATE: Record<string, number> = {
  "Court · Fiduciary": 0.005,
  Contract: 0.014,
  "License & Permit": 0.012,
  Notary: 0.01,
  Fidelity: 0.008,
};
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const EXCEPTIONS = [
  "Indemnity (GAI) expires before the renewed term",
  "Carrier non-renewed this class — re-market needed",
  "Penal sum should step down per a contract milestone",
  "Awaiting updated financials from the principal",
  "Obligee revised the approved form — re-match needed",
];

export const RENEWALS: RenewalEvent[] = BONDS.filter((b) => b.status === "Renewing")
  .sort((a, b) => a.expiresInDays - b.expiresInDays)
  .map((b, i) => {
    const isException = i < EXCEPTIONS.length;
    const premiumNum = Math.round(b.penalSumNum * (RATE[b.bondClass] ?? 0.01));
    return {
      id: `REN-2026-${200 + i}`,
      bondId: b.id,
      principal: b.principal,
      bondTypeName: b.bondTypeName,
      carrier: b.carrier,
      expiry: b.expiry,
      expiresInDays: b.expiresInDays,
      premium: usd.format(premiumNum),
      window: b.expiresInDays <= 30 ? 30 : b.expiresInDays <= 60 ? 60 : 90,
      clean: !isException,
      exception: isException ? EXCEPTIONS[i] : undefined,
    };
  });

const cleanPremiumNum = BONDS.filter((b) => b.status === "Renewing").reduce(
  (n, b, i) => (i >= EXCEPTIONS.length ? n + Math.round(b.penalSumNum * (RATE[b.bondClass] ?? 0.01)) : n),
  0,
);

export const RENEWAL_SUMMARY = {
  total: RENEWALS.length,
  clean: RENEWALS.filter((r) => r.clean).length,
  exceptions: RENEWALS.filter((r) => !r.clean).length,
  cleanPremium: usd.format(cleanPremiumNum),
};
