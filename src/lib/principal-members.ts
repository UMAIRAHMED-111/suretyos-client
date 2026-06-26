import { isIndividualType, type PrincipalRow, type PrincipalType } from "./principals";

/** A person attached to a principal — a partner, co-guardian, officer or office contact. */
export interface PrincipalMember {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  /** On the General Agreement of Indemnity (multi-individual structures need all of them). */
  indemnitor: boolean;
}

const INDEMNITOR_ROLES: Record<PrincipalType, string[]> = {
  Individual: ["Principal"],
  Company: ["President", "Chief Financial Officer", "Corporate Secretary", "Treasurer"],
  "Multi-individual law firm": ["Managing Partner", "Partner", "Partner", "Of Counsel", "Associate"],
  "Professional guardian": ["Licensed Guardian"],
  "Multi-individual professional guardian": ["Co-Guardian", "Co-Guardian", "Co-Guardian"],
};

/** A non-indemnitor day-to-day contact, per structure. */
const ADMIN_ROLE: Record<PrincipalType, string | null> = {
  Individual: null,
  Company: "Accounts Payable",
  "Multi-individual law firm": "Paralegal",
  "Professional guardian": "Office Administrator",
  "Multi-individual professional guardian": "Case Manager",
};

const FIRST = [
  "James", "Maria", "David", "Susan", "Robert", "Linda", "Michael", "Patricia",
  "John", "Jennifer", "William", "Elizabeth", "Richard", "Barbara", "Thomas",
  "Karen", "Daniel", "Nancy", "Mark", "Sandra", "Paul", "Carol", "Steven", "Donna",
];
const LAST = [
  "Whitfield", "Marsh", "Calderon", "Ng", "Okonkwo", "Petrov", "Salazar", "Brennan",
  "Iyer", "Friedman", "Castillo", "Donnelly", "Rourke", "Bianchi", "Acosta", "Mercer",
  "Halloran", "Vega", "Sato", "Klein",
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function makeMember(
  id: string,
  name: string,
  role: string,
  base: string,
  h: number,
  i: number,
  indemnitor: boolean,
): PrincipalMember {
  const parts = name.split(" ");
  const first = parts[0] ?? "";
  const last = parts[parts.length - 1] ?? "";
  const email = `${`${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, "")}@${base}.com`;
  const phone = `(602) 555-0${((h + i * 131) % 900) + 100}`;
  return { id, name, role, email, phone, indemnitor };
}

/** Deterministic, believable member roster for a principal (empty for plain individuals). */
export function seedMembers(p: PrincipalRow): PrincipalMember[] {
  if (p.type === "Individual") return [];
  const h = hash(p.slug);
  const base = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16) || "client";
  const roles = INDEMNITOR_ROLES[p.type];
  // For guardian structures the principal name IS the lead person.
  const leadIsPerson = isIndividualType(p.type);
  const out: PrincipalMember[] = [];

  for (let i = 0; i < p.indemnitors; i++) {
    let name: string;
    if (i === 0 && leadIsPerson) {
      name = p.name;
    } else {
      const first = FIRST[(h + i * 7) % FIRST.length];
      const last = LAST[(h + i * 5) % LAST.length];
      name = `${first} ${last}`;
    }
    out.push(makeMember(`${p.slug}-m${i}`, name, roles[i % roles.length], base, h, i, true));
  }

  const admin = ADMIN_ROLE[p.type];
  if (admin) {
    const first = FIRST[(h + 97) % FIRST.length];
    const last = LAST[(h + 53) % LAST.length];
    out.push(makeMember(`${p.slug}-adm`, `${first} ${last}`, admin, base, h, p.indemnitors, false));
  }
  return out;
}
