import {
  PenLine,
  RefreshCw,
  ShieldCheck,
  SendHorizontal,
  Search,
  type LucideIcon,
} from "lucide-react";

export type ChatRole = "user" | "assistant";

export interface ToolStep {
  label: string;
  detail?: string;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  /** Prose body (assistant explanation or user text). */
  text?: string;
  /** Claude-style collapsible tool-step chips shown before the text. */
  steps?: ToolStep[];
  /** When set, renders the referenced proposal inline as a confirm card. */
  proposalId?: string;
  /** Attached document file names (user messages). */
  attachments?: string[];
}

export interface QuickAction {
  icon: LucideIcon;
  label: string;
  prompt: string;
}

export const QUICK_ACTIONS: QuickAction[] = [
  { icon: PenLine, label: "Draft a bond", prompt: "Draft a new bond" },
  { icon: RefreshCw, label: "Renewals due", prompt: "Show renewals due in the next 30 days" },
  { icon: ShieldCheck, label: "Run compliance", prompt: "Run a compliance check on a federal bond" },
  { icon: SendHorizontal, label: "Submit to carrier", prompt: "Submit a package to a carrier" },
  { icon: Search, label: "Find a bond", prompt: "Find a bond by principal or number" },
];

/** The greeting shown at the top of the thread / in the empty composer state. */
export const CHAT_GREETING = {
  heading: "What can I take off your plate?",
  sub: "I handled 31 actions overnight across every desk. 4 need your confirm — ask me anything, or give me an instruction.",
};

/**
 * Seeded conversation that demonstrates the chat-first operating model end to
 * end: the agent has already run intake → drafting → submission → issuance →
 * renewals → compliance → books overnight, and surfaces only what needs a human
 * confirm. The operator can run the whole agency from this thread.
 */
export const SEED_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    text: "What needs me right now?",
  },
  {
    id: "m2",
    role: "assistant",
    steps: [
      { label: "Scanned 7 desks", detail: "Intake, Submission, Drafting, Renewals, Compliance, Books, Delivery" },
      { label: "Reconciled overnight work", detail: "31 actions · 27 cleared automatically" },
      { label: "Ranked 4 open items by urgency" },
    ],
    text: "Good morning. Overnight I cleared 27 of 31 actions on my own and held 4 for your confirm — nothing bound without you.\n\nThe most time-sensitive is a new court bond that arrived by email at 6:48 AM. I've parsed it, matched the court's approved form and priced it. It's clean — confirm the details and I'll route it to market.",
    proposalId: "SUB-2026-0901",
  },
  {
    id: "m3",
    role: "user",
    text: "Before I confirm — walk me through everything you handled overnight.",
  },
  {
    id: "m4",
    role: "assistant",
    steps: [
      { label: "Intake desk", detail: "Parsed 9 inbound emails + 2 shared-form submissions" },
      { label: "Drafting desk", detail: "Generated 11 bond + POA packages from approved forms" },
      { label: "Delivery desk", detail: "Auto-issued 6 license & notary bonds after producer confirm" },
      { label: "Submission desk", detail: "Sent 3 contract packages via Surety2000" },
      { label: "Renewals desk", detail: "Drafted 18 continuation certificates · 5 flagged" },
      { label: "Compliance desk", detail: "Ran Treasury Circular 570 checks on 2 federal bonds" },
      { label: "Books desk", detail: "Reconciled 5 carrier statements · posted commission" },
    ],
    text: "Here's the night, desk by desk:\n\n• Intake — parsed 11 new requests, classified each by bond type and opened submissions. 9 came in by email, 2 from the shared form.\n• Drafting — generated 11 bond packages on the obligee-approved forms with carrier POAs attached.\n• Delivery — 6 small license and notary bonds were standard and templated; I issued them once a producer signed, then emailed the executed bond + invoice.\n• Submission — assembled and sent 3 contract packages to carriers, capacity checked.\n• Renewals — 23 bonds renew in the next 90 days; I drafted 18 clean continuations ($48,950 premium) and flagged 5 exceptions.\n• Compliance — verified 2 federal bonds against the Treasury list and confirmed the carriers clear the penal sums.\n• Books — reconciled 5 of 6 carrier statements and posted commission; one Travelers line is short.\n\nFour things still need you: this court bond, a $1.2M public-school submission, a renewal with a lapsing indemnity, and the Travelers statement exception. Want them one at a time?",
  },
  {
    id: "m5",
    role: "user",
    text: "Yes — show me the public-school one.",
  },
  {
    id: "m6",
    role: "assistant",
    steps: [
      { label: "Pulled Applied Epic task", detail: "#EP-44120 · Vanguard Builders" },
      { label: "Applied Little Miller Act structure", detail: "Public works → dual obligee" },
      { label: "Checked carrier appetite & capacity", detail: "$1.2M vs $5M single / $12M aggregate" },
    ],
    text: "Vanguard Builders won a $1.2M Mesa school district contract — public works, so the Little Miller Act applies and I structured a dual-obligee Performance + Payment bond. Vanguard's GAI is current, and the exposure sits well inside Liberty Mutual's limits. The bid award is in 6 days, so this is the one to move next. Confirm the carrier and I'll send the package.",
    proposalId: "SUB-2026-0884",
  },
  {
    id: "m7",
    role: "user",
    text: "What's the renewal you flagged?",
  },
  {
    id: "m8",
    role: "assistant",
    steps: [
      { label: "Checked the 90-day renewal window", detail: "23 bonds · 18 prepared · 5 exceptions" },
      { label: "Cross-checked indemnity expiry against renewed term" },
    ],
    text: "Sierra Mechanical's contractor P&P renews in 11 days, but their General Agreement of Indemnity expires before the renewed term ends — so I can't continue the bond on stale indemnity. I've drafted a refreshed GAI and a continuation certificate, and queued an email to their CFO for signature. I've held it rather than send, because re-indemnification is a judgment call. Want me to send the refresh request?",
    proposalId: "REN-2026-0233",
  },
  {
    id: "m9",
    role: "user",
    text: "Did the federal compliance checks pass?",
  },
  {
    id: "m10",
    role: "assistant",
    steps: [
      { label: "Ran Treasury Circular 570 check", detail: "2 federal bonds" },
      { label: "Verified underwriting limits vs penal sums" },
      { label: "Checked agency & producer licensing by state" },
    ],
    text: "Both passed. On the two federal jobs I confirmed each surety is on the Treasury's approved list (Circular 570) and that its single-bond underwriting limit clears the penal sum — one was a $640k miscellaneous bond on RLI, well inside their T-listing. I also verified the producer holds an active license in the bond's state. If a named carrier had fallen short, I'd have held the submission and proposed a T-listed alternative for you to approve — nothing binds on a non-qualifying surety.",
  },
  {
    id: "m11",
    role: "user",
    text: "And the books — what's the Travelers exception?",
  },
  {
    id: "m12",
    role: "assistant",
    steps: [
      { label: "Matched statement lines to invoices", detail: "Travelers · March statement" },
      { label: "Found 1 unmatched line", detail: "Variance $1,250" },
    ],
    text: "Travelers' March statement is reconciled except one line: they billed $1,250 of premium I have no matching invoice for — it looks like a mid-term rider that was bound directly with the carrier and never came back through us. Everything else matched and posted commission automatically. Open the Travelers statement in Books and upload the rider invoice and I'll close it out, or I can email the underwriter to confirm the charge first. Which do you prefer?",
  },
  {
    id: "m13",
    role: "user",
    text: "Good. Confirm the court bond and send Vanguard to Liberty Mutual.",
  },
  {
    id: "m14",
    role: "assistant",
    steps: [
      { label: "Queued producer signature", detail: "Linda Vance administrator bond" },
      { label: "Prepared Surety2000 submission", detail: "Vanguard → Liberty Mutual" },
    ],
    text: "On it. Both need a licensed producer's signature to bind, so I've put them at the top of your confirm queue — tap each card to sign. The moment you do, I'll issue the Vance bond and email the executed bond + invoice, and submit the Vanguard package to Liberty Mutual with tracking. I'll report back here when the carrier responds.",
  },
];
