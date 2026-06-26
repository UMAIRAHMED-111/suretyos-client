import {
  Inbox,
  SendHorizontal,
  PenLine,
  RefreshCw,
  ShieldCheck,
  MessagesSquare,
  Scale,
  type LucideIcon,
} from "lucide-react";

export type DeskId =
  | "intake"
  | "submission"
  | "drafting"
  | "renewals"
  | "compliance"
  | "client"
  | "books";

export interface DeskMeta {
  id: DeskId;
  label: string;
  /** The employee role this desk replaces — shown as a tooltip / subtitle. */
  role: string;
  icon: LucideIcon;
}

/**
 * The AI works a set of named "desks", each mirroring a job a surety employee
 * does. This is the mental model the whole console is organized around.
 */
export const DESKS: Record<DeskId, DeskMeta> = {
  intake: {
    id: "intake",
    label: "Intake",
    role: "Reads inbound requests, classifies the bond, opens a submission",
    icon: Inbox,
  },
  submission: {
    id: "submission",
    label: "Submission",
    role: "Assembles the carrier package, picks the market, submits",
    icon: SendHorizontal,
  },
  drafting: {
    id: "drafting",
    label: "Drafting",
    role: "Generates bond forms, riders, POAs and continuation certificates",
    icon: PenLine,
  },
  renewals: {
    id: "renewals",
    label: "Renewals",
    role: "Watches every expiry, drafts continuations, chases the client",
    icon: RefreshCw,
  },
  compliance: {
    id: "compliance",
    label: "Compliance",
    role: "Validates T-listing, penal-sum limits and statutory triggers",
    icon: ShieldCheck,
  },
  client: {
    id: "client",
    label: "Client Desk",
    role: "Drafts client comms, collects documents, answers status",
    icon: MessagesSquare,
  },
  books: {
    id: "books",
    label: "Books",
    role: "Reconciles bound vs. invoiced vs. carrier statement, syncs the AMS",
    icon: Scale,
  },
};

export const DESK_ORDER: DeskId[] = [
  "intake",
  "submission",
  "drafting",
  "renewals",
  "compliance",
  "client",
  "books",
];

/** Desks grouped by the stage of the agency workflow they serve. */
export const DESK_GROUPS: { label: string; desks: DeskId[] }[] = [
  { label: "Intake & placement", desks: ["intake", "submission", "drafting"] },
  { label: "Servicing", desks: ["renewals", "compliance", "client"] },
  { label: "Finance", desks: ["books"] },
];
