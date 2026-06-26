import type { StepType } from "./workflow-steps";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type FieldType =
  | "text"
  | "number"
  | "currency"
  | "date"
  | "select"
  | "entity"
  | "email";

export interface FieldValidation {
  /** Numeric / currency bounds (stored as display strings). */
  min?: string;
  max?: string;
  /** Text length + pattern. */
  maxLength?: number;
  pattern?: "email" | "phone" | "zip" | "none";
}

export interface FieldRule {
  /** Show this field only when another field's value equals `equals`. */
  showIfLabel: string;
  equals: string;
}

export interface IntakeField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  help?: string;
  /** Which page (0-based) of a multi-page form this field belongs to. */
  page?: number;
  validation?: FieldValidation;
  rule?: FieldRule;
}

export interface FormPage {
  id: string;
  title: string;
  description?: string;
}

export interface WorkflowStep {
  id: string;
  type: StepType;
  title: string;
  config: Record<string, string | string[]>;
  /** Only on `condition` steps — each branch holds its own ordered steps. */
  branches?: { id: string; label: string; steps: WorkflowStep[] }[];
}

export interface Sop {
  bondTypeId: string;
  title: string;
  summary: string;
  body: string;
  owner: string;
  updated: string;
  version: string;
}

export interface BondType {
  id: string;
  name: string;
  bondClass: string;
  description: string;
  status: "active" | "draft";
  activeBonds: number;
  updated: string;
  owner: string;
  built: boolean;
}

export interface Playbook {
  bondTypeId: string;
  formName: string;
  formPages: FormPage[];
  fields: IntakeField[];
  trigger: WorkflowStep;
  steps: WorkflowStep[];
  sop: Sop;
}

export type TemplateKind =
  | "Bond form"
  | "Power of Attorney"
  | "Indemnity (GAI)"
  | "Continuation certificate"
  | "Invoice"
  | "Rider";

export interface TemplateField {
  token: string;
  source: string;
}

export interface TemplateDoc {
  id: string;
  name: string;
  kind: TemplateKind;
  format: ".docx" | ".pdf";
  updated: string;
  /** The document body. `{{tokens}}` are merge fields resolved from `fields`. */
  body: string;
  fields: TemplateField[];
}

/** Non-form sources a token can map to. */
export const SYSTEM_SOURCES = [
  "Producer · Dana Okafor",
  "Confirm step · Licensed producer",
  "Submission · Carrier",
  "Principal · Indemnitors",
  "Carrier system · POA number",
  "Computed · premium (rate × penal sum)",
  "Computed · commission (30%)",
  "Issue date",
  "Issue date + Net 30",
];

/** All source options for a bond type: its intake fields + system values. */
export function getSources(bondTypeId: string): { group: string; options: string[] }[] {
  const form = getPlaybookForm(bondTypeId);
  return [
    { group: "Intake form", options: form.fields.map((f) => `Form · ${f.label}`) },
    { group: "System", options: SYSTEM_SOURCES },
  ];
}

export function getTemplate(bondTypeId: string, templateId: string): TemplateDoc | undefined {
  return getTemplates(bondTypeId).find((t) => t.id === templateId);
}

/* -------------------------------------------------------------------------- */
/*  Bond type registry                                                        */
/* -------------------------------------------------------------------------- */

export const BOND_TYPES: BondType[] = [
  {
    id: "probate-administrator",
    name: "Probate Administrator Bond",
    bondClass: "Court · Fiduciary",
    description:
      "Confirm-and-go fiduciary bond for an estate administrator. Form-driven, small penal sums, little financial underwriting.",
    status: "active",
    activeBonds: 312,
    updated: "2 days ago",
    owner: "Dana Okafor",
    built: true,
  },
  {
    id: "contract-pp",
    name: "Contract Performance & Payment",
    bondClass: "Contract",
    description:
      "Public & private construction. Real underwriting — WIP, financials, GAI, capacity. Miller / Little Miller Act on public works.",
    status: "active",
    activeBonds: 188,
    updated: "5 days ago",
    owner: "Dana Okafor",
    built: true,
  },
  {
    id: "contractor-license",
    name: "Contractor License Bond",
    bondClass: "License & Permit",
    description:
      "Required by a licensing board to hold a contractor license. Standardized form, recurring annual term, batchable.",
    status: "active",
    activeBonds: 421,
    updated: "1 week ago",
    owner: "Marcus Reilly",
    built: true,
  },
  {
    id: "probate-executor",
    name: "Probate Executor Bond",
    bondClass: "Court · Fiduciary",
    description: "Fiduciary bond for a will's named executor. Near-identical handling to the administrator bond.",
    status: "active",
    activeBonds: 96,
    updated: "3 weeks ago",
    owner: "Dana Okafor",
    built: false,
  },
  {
    id: "notary",
    name: "Notary Bond",
    bondClass: "Notary",
    description: "Standardized, small, high-volume. Near-instant templated issuance.",
    status: "active",
    activeBonds: 140,
    updated: "1 month ago",
    owner: "Marcus Reilly",
    built: false,
  },
  {
    id: "fidelity-dishonesty",
    name: "Employee Dishonesty Bond",
    bondClass: "Fidelity",
    description: "Commercial fidelity coverage against employee theft. Standardized, mid-volume.",
    status: "draft",
    activeBonds: 0,
    updated: "Just now",
    owner: "Marcus Reilly",
    built: false,
  },
];

/* -------------------------------------------------------------------------- */
/*  The fully-built playbook — Probate Administrator Bond                     */
/* -------------------------------------------------------------------------- */

export const PROBATE_PLAYBOOK: Playbook = {
  bondTypeId: "probate-administrator",
  formName: "Administrator bond — intake",
  formPages: [
    { id: "pg1", title: "Court & case", description: "Where the bond is filed and under which matter." },
    { id: "pg2", title: "Principal", description: "Who is being bonded as administrator." },
    { id: "pg3", title: "Bond details", description: "Amount, dates and where to send the executed bond." },
  ],
  fields: [
    { id: "f3", label: "Obligee (court)", type: "entity", required: true, placeholder: "e.g. Maricopa County Superior Court", page: 0 },
    { id: "f4", label: "Case number", type: "text", required: true, placeholder: "PB0000-00000", page: 0, validation: { pattern: "none", maxLength: 16 } },
    { id: "f1", label: "Principal (administrator)", type: "entity", required: true, placeholder: "Person or company", help: "The fiduciary who must perform the obligation.", page: 1 },
    { id: "f2", label: "Principal type", type: "select", required: true, options: ["Individual", "Company"], page: 1 },
    { id: "f9", label: "Company name", type: "text", required: true, placeholder: "Legal entity name", page: 1, rule: { showIfLabel: "Principal type", equals: "Company" } },
    { id: "f5", label: "Penal sum", type: "currency", required: true, placeholder: "$0", help: "Set by the court, usually the estate value.", page: 2, validation: { min: "$500", max: "$5,000,000" } },
    { id: "f6", label: "Estate value", type: "currency", required: false, placeholder: "$0", page: 2 },
    { id: "f7", label: "Effective date", type: "date", required: true, page: 2 },
    { id: "f8", label: "Requestor email", type: "email", required: true, placeholder: "paralegal@firm.com", help: "Where the executed bond + invoice are sent.", page: 2, validation: { pattern: "email" } },
  ],
  trigger: {
    id: "trigger",
    type: "trigger",
    title: "Intake form submitted",
    config: { source: "Intake form submitted" },
  },
  steps: [
    {
      id: "s1",
      type: "validate",
      title: "Validate request",
      config: { checks: ["Obligee-approved form match", "Penal-sum band"] },
    },
    {
      id: "s2",
      type: "condition",
      title: "Penal sum over $100,000?",
      config: { field: "Penal sum", operator: "greater than", value: "$100,000" },
      branches: [
        {
          id: "b1",
          label: "Over $100,000",
          steps: [
            { id: "s2a", type: "fill_document", title: "Draft GAI for indemnitors", config: { template: "General Agreement of Indemnity (GAI)", format: ".docx" } },
            { id: "s2b", type: "confirm", title: "Underwriting review", config: { role: "Licensed producer", label: "Approve & continue" } },
          ],
        },
        {
          id: "b2",
          label: "Under $100,000",
          steps: [
            { id: "s2c", type: "validate", title: "Confirm no GAI required", config: { checks: ["GAI on file"] } },
          ],
        },
      ],
    },
    {
      id: "s3",
      type: "fill_document",
      title: "Generate bond + POA",
      config: { template: "Bond form (obligee-approved)", format: ".docx" },
    },
    {
      id: "s4",
      type: "confirm",
      title: "Licensed producer signs",
      config: { role: "Licensed producer", label: "Sign & issue bond" },
    },
    {
      id: "s5",
      type: "send_email",
      title: "Send executed bond + invoice",
      config: { to: "Client / Principal", template: "Executed bond + invoice" },
    },
    {
      id: "s6",
      type: "sync_ams",
      title: "Push policy to Applied Epic",
      config: { system: "Applied Epic", direction: "Push" },
    },
    {
      id: "s7",
      type: "schedule_renewal",
      title: "Set continuation watch",
      config: { lead: "60 days", action: "Both" },
    },
  ],
  sop: {
    bondTypeId: "probate-administrator",
    title: "Administrator bond — standard operating procedure",
    summary:
      "How Keystone places a probate administrator bond, end to end, and where a licensed producer must confirm.",
    body: `An administrator's bond guarantees that a court-appointed estate administrator will perform their duties honestly. It is a Court / Fiduciary bond — form-driven, with the penal sum set by the court (usually the estate value) and little or no financial underwriting below $100,000.

1. Intake. The request arrives by email or the intake form. Capture the principal (administrator), the obligee court, the case number, the penal sum and the requestor's email. SuretyOS parses inbound email automatically and pre-fills the form.

2. Validation. Confirm the obligee-approved form for the specific court and that the penal sum sits within the fiduciary band. Using the wrong court form is a rejection.

3. Underwriting threshold. At or below $100,000, no GAI is required and the bond proceeds to drafting. Above $100,000, draft a General Agreement of Indemnity for the indemnitors and route to a licensed producer for an underwriting review before continuing.

4. Drafting. Generate the bond on the court-approved form and attach the carrier Power of Attorney.

5. Confirm (regulatory boundary). A licensed producer reviews and signs. SuretyOS proposes; a licensed producer binds — always.

6. Delivery & records. Email the executed bond and invoice to the requestor, push the policy to Applied Epic, and set a 60-day continuation watch so the renewal is never missed.`,
    owner: "Dana Okafor",
    updated: "2 days ago",
    version: "v3",
  },
};

/* -------------------------------------------------------------------------- */
/*  Template documents — the Word/PDF packages the workflow fills             */
/* -------------------------------------------------------------------------- */

const PROBATE_TEMPLATES: TemplateDoc[] = [
  {
    id: "t-bond",
    name: "Maricopa administrator bond (PB-101)",
    kind: "Bond form",
    format: ".docx",
    updated: "2 days ago",
    body: `KNOW ALL MEN BY THESE PRESENTS, that {{principal_name}}, as Principal, and Keystone Surety Partners, as Surety, are held and firmly bound unto {{obligee}} in the penal sum of {{penal_sum}}, for the payment of which we bind ourselves firmly by these presents.

THE CONDITION OF THIS OBLIGATION is such that the Principal has been appointed administrator of the estate in case number {{case_number}}, with this bond effective {{effective_date}}.

NOW THEREFORE, if the Principal shall faithfully discharge all duties of the trust according to law, then this obligation shall be void; otherwise it shall remain in full force and effect.

Executed and sealed by {{producer_signature}}, a duly licensed producer.`,
    fields: [
      { token: "{{principal_name}}", source: "Form · Principal (administrator)" },
      { token: "{{obligee}}", source: "Form · Obligee (court)" },
      { token: "{{case_number}}", source: "Form · Case number" },
      { token: "{{penal_sum}}", source: "Form · Penal sum" },
      { token: "{{effective_date}}", source: "Form · Effective date" },
      { token: "{{producer_signature}}", source: "Confirm step · Licensed producer" },
    ],
  },
  {
    id: "t-poa",
    name: "Carrier Power of Attorney",
    kind: "Power of Attorney",
    format: ".pdf",
    updated: "2 weeks ago",
    body: `POWER OF ATTORNEY — {{carrier}}

KNOW ALL MEN, that {{carrier}} does hereby make, constitute and appoint {{attorney_in_fact}} its true and lawful Attorney-in-Fact, under Power of Attorney No. {{poa_number}}, to execute and deliver on its behalf surety bonds not exceeding {{penal_sum}} in penal sum.

This Power of Attorney is signed and sealed by authority of the carrier's board of directors and remains in effect until revoked.`,
    fields: [
      { token: "{{carrier}}", source: "Submission · Carrier" },
      { token: "{{attorney_in_fact}}", source: "Producer · Dana Okafor" },
      { token: "{{poa_number}}", source: "Carrier system" },
      { token: "{{penal_sum}}", source: "Form · Penal sum" },
    ],
  },
  {
    id: "t-gai",
    name: "General Agreement of Indemnity",
    kind: "Indemnity (GAI)",
    format: ".docx",
    updated: "1 month ago",
    body: `GENERAL AGREEMENT OF INDEMNITY

This Agreement is entered into by {{indemnitors}} (the "Indemnitors") in favor of Keystone Surety Partners (the "Surety"), in consideration of the Surety's execution of one or more bonds on behalf of {{principal_name}}, effective {{effective_date}}.

The Indemnitors jointly and severally agree to indemnify and hold the Surety harmless from any and all loss, cost, and expense of any kind arising from such bonds.`,
    fields: [
      { token: "{{indemnitors}}", source: "Principal · Indemnitors" },
      { token: "{{principal_name}}", source: "Form · Principal (administrator)" },
      { token: "{{effective_date}}", source: "Form · Effective date" },
    ],
  },
  {
    id: "t-invoice",
    name: "Premium invoice",
    kind: "Invoice",
    format: ".docx",
    updated: "5 days ago",
    body: `INVOICE — Keystone Surety Partners

Bill to: {{bill_to}}

Surety bond premium .................... {{premium}}
Producer commission .................... {{commission}}

Payment due: {{due_date}}

Thank you for your business.`,
    fields: [
      { token: "{{bill_to}}", source: "Form · Requestor email" },
      { token: "{{premium}}", source: "Computed · rate × penal sum" },
      { token: "{{commission}}", source: "Computed · 30% of premium" },
      { token: "{{due_date}}", source: "Issue date + Net 30" },
    ],
  },
];

const STARTER_TEMPLATES: TemplateDoc[] = [
  {
    id: "t-bond",
    name: "Bond form (obligee-approved)",
    kind: "Bond form",
    format: ".docx",
    updated: "Just now",
    body: `KNOW ALL MEN BY THESE PRESENTS, that {{principal}}, as Principal, is held and firmly bound unto {{obligee}} in the penal sum of {{penal_sum}}.

THE CONDITION OF THIS OBLIGATION is such that the Principal shall faithfully perform the obligation for which this bond is given.`,
    fields: [
      { token: "{{principal}}", source: "Form · Principal" },
      { token: "{{obligee}}", source: "Form · Obligee" },
      { token: "{{penal_sum}}", source: "Form · Penal sum" },
    ],
  },
  {
    id: "t-invoice",
    name: "Premium invoice",
    kind: "Invoice",
    format: ".docx",
    updated: "Just now",
    body: `INVOICE

Surety bond premium .......... {{premium}}
Producer commission .......... {{commission}}`,
    fields: [
      { token: "{{premium}}", source: "Computed · rate × penal sum" },
      { token: "{{commission}}", source: "Computed · commission %" },
    ],
  },
];

export function getTemplates(id: string): TemplateDoc[] {
  return id === "probate-administrator" ? PROBATE_TEMPLATES : STARTER_TEMPLATES;
}

export function getBondType(id: string): BondType | undefined {
  return BOND_TYPES.find((b) => b.id === id);
}

/** The form spec (pages + fields) for a bond type, used by the public intake page. */
export function getPlaybookForm(id: string): {
  formName: string;
  formPages: FormPage[];
  fields: IntakeField[];
} {
  if (id === "probate-administrator") {
    return {
      formName: PROBATE_PLAYBOOK.formName,
      formPages: PROBATE_PLAYBOOK.formPages,
      fields: PROBATE_PLAYBOOK.fields,
    };
  }
  const bt = getBondType(id);
  const name = bt?.name ?? id;
  return {
    formName: `${name} — intake`,
    formPages: [{ id: "pg0", title: "Request details" }],
    fields: [
      { id: "p1", label: "Principal", type: "entity", required: true, page: 0 },
      { id: "p2", label: "Obligee", type: "entity", required: true, page: 0 },
      { id: "p3", label: "Penal sum", type: "currency", required: true, placeholder: "$0", page: 0 },
      { id: "p4", label: "Effective date", type: "date", required: true, page: 0 },
      { id: "p5", label: "Requestor email", type: "email", required: true, placeholder: "you@firm.com", page: 0 },
    ],
  };
}

export function getSop(id: string): Sop {
  if (id === "probate-administrator") return PROBATE_PLAYBOOK.sop;
  const bt = getBondType(id);
  const name = bt?.name ?? id;
  return {
    bondTypeId: id,
    title: `${name} — standard operating procedure`,
    summary:
      "How your team places this bond, end to end, and where a licensed producer must confirm.",
    body: `Document the end-to-end procedure for the ${name} here.\n\nStart with intake (what to capture), then validation, drafting, the confirm step where a licensed producer binds, and finally delivery and records.\n\nThe Workflow on this bond type is the executable version of this procedure — keep the two in step.`,
    owner: bt?.owner ?? "Dana Okafor",
    updated: bt?.updated ?? "Just now",
    version: bt?.built ? "v2" : "v1",
  };
}
