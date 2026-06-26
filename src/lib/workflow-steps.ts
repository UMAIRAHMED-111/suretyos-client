import {
  Mailbox,
  ShieldCheck,
  FileText,
  Send,
  FolderPlus,
  GitBranch,
  Hand,
  Building2,
  Database,
  CalendarClock,
  type LucideIcon,
} from "lucide-react";

export type StepType =
  | "trigger"
  | "validate"
  | "fill_document"
  | "send_email"
  | "create_submission"
  | "condition"
  | "confirm"
  | "submit_carrier"
  | "sync_ams"
  | "schedule_renewal";

export type StepKind = "trigger" | "action" | "logic" | "human";

export interface ConfigField {
  key: string;
  label: string;
  control: "text" | "select" | "textarea" | "multiselect";
  options?: string[];
  placeholder?: string;
}

export interface StepMeta {
  type: StepType;
  label: string;
  blurb: string;
  icon: LucideIcon;
  kind: StepKind;
  fields: ConfigField[];
}

export const STEP_META: Record<StepType, StepMeta> = {
  trigger: {
    type: "trigger",
    label: "Trigger",
    blurb: "What starts this workflow",
    icon: Mailbox,
    kind: "trigger",
    fields: [
      {
        key: "source",
        label: "Source",
        control: "select",
        options: ["Intake form submitted", "Inbound email", "AMS task", "Web lead", "Renewal schedule"],
      },
    ],
  },
  validate: {
    type: "validate",
    label: "Validate",
    blurb: "Run checks before proceeding",
    icon: ShieldCheck,
    kind: "action",
    fields: [
      {
        key: "checks",
        label: "Checks to run",
        control: "multiselect",
        options: [
          "Obligee-approved form match",
          "Penal-sum band",
          "T-listing (Circular 570)",
          "GAI on file",
          "Capacity within limits",
          "Public-works / Miller Act trigger",
        ],
      },
    ],
  },
  fill_document: {
    type: "fill_document",
    label: "Fill document",
    blurb: "Generate a document from a template",
    icon: FileText,
    kind: "action",
    fields: [
      {
        key: "template",
        label: "Template",
        control: "select",
        options: [
          "Bond form (obligee-approved)",
          "Power of Attorney (POA)",
          "General Agreement of Indemnity (GAI)",
          "Continuation certificate",
          "Rider",
          "Invoice",
        ],
      },
      { key: "format", label: "Output", control: "select", options: [".docx", ".pdf"] },
    ],
  },
  send_email: {
    type: "send_email",
    label: "Send email",
    blurb: "Draft & send an email",
    icon: Send,
    kind: "action",
    fields: [
      {
        key: "to",
        label: "Recipient",
        control: "select",
        options: ["Client / Principal", "Obligee", "Carrier", "Indemnitors", "Paralegal"],
      },
      {
        key: "template",
        label: "Email template",
        control: "select",
        options: [
          "Executed bond + invoice",
          "Document request",
          "Status update",
          "GAI refresh request",
          "Renewal notice",
        ],
      },
    ],
  },
  create_submission: {
    type: "create_submission",
    label: "Create submission",
    blurb: "Open a submission & route to market",
    icon: FolderPlus,
    kind: "action",
    fields: [
      {
        key: "routing",
        label: "Market routing",
        control: "select",
        options: ["Auto-route by appetite", "Specific carrier", "MGA / MGU"],
      },
    ],
  },
  condition: {
    type: "condition",
    label: "Condition",
    blurb: "Branch the workflow on a rule",
    icon: GitBranch,
    kind: "logic",
    fields: [
      {
        key: "field",
        label: "Field",
        control: "select",
        options: ["Penal sum", "Bond class", "Federal project", "Credit tier", "Public works", "Principal type"],
      },
      {
        key: "operator",
        label: "Operator",
        control: "select",
        options: ["is", "is not", "greater than", "less than", "at least", "at most"],
      },
      { key: "value", label: "Value", control: "text", placeholder: "e.g. $100,000" },
    ],
  },
  confirm: {
    type: "confirm",
    label: "Confirm",
    blurb: "Stop for a human to confirm / sign",
    icon: Hand,
    kind: "human",
    fields: [
      {
        key: "role",
        label: "Who confirms",
        control: "select",
        options: ["Licensed producer", "Any user", "Account manager"],
      },
      { key: "label", label: "Confirm label", control: "text", placeholder: "e.g. Sign & issue bond" },
    ],
  },
  submit_carrier: {
    type: "submit_carrier",
    label: "Submit to carrier",
    blurb: "Send the package to a market",
    icon: Building2,
    kind: "action",
    fields: [
      {
        key: "channel",
        label: "Channel",
        control: "select",
        options: ["Surety2000", "Carrier portal / API", "Tinubu", "Bond-Pro", "eDelivery"],
      },
    ],
  },
  sync_ams: {
    type: "sync_ams",
    label: "Sync AMS",
    blurb: "Write the result back to the system of record",
    icon: Database,
    kind: "action",
    fields: [
      { key: "system", label: "System", control: "select", options: ["Applied Epic", "AMS360", "EZLynx", "Vertafore"] },
      { key: "direction", label: "Direction", control: "select", options: ["Push", "Two-way"] },
    ],
  },
  schedule_renewal: {
    type: "schedule_renewal",
    label: "Schedule renewal",
    blurb: "Set the continuation watch",
    icon: CalendarClock,
    kind: "action",
    fields: [
      { key: "lead", label: "Lead time", control: "select", options: ["90 days", "60 days", "30 days"] },
      { key: "action", label: "On trigger", control: "select", options: ["Draft continuation", "Notify client", "Both"] },
    ],
  },
};

/** Step types offered in the "add step" palette (everything but the trigger). */
export const PALETTE: StepType[] = [
  "validate",
  "condition",
  "fill_document",
  "send_email",
  "create_submission",
  "submit_carrier",
  "confirm",
  "sync_ams",
  "schedule_renewal",
];

export const KIND_STYLES: Record<StepKind, { dot: string; chip: string }> = {
  trigger: { dot: "bg-info", chip: "bg-info-subtle text-info-ink" },
  action: { dot: "bg-confirm", chip: "bg-confirm-subtle text-confirm" },
  logic: { dot: "bg-warning", chip: "bg-warning-subtle text-warning-ink" },
  human: { dot: "bg-navy", chip: "bg-secondary text-secondary-foreground" },
};
