"use client";

import * as React from "react";
import {
  SEED_MESSAGES,
  type ChatMessage,
} from "@/lib/chat-data";
import type { Proposal } from "@/lib/console-data";

export type ChatMode = "collapsed" | "docked" | "full";

interface ProposalHandlers {
  onConfirm: () => void;
  onDeny: () => void;
}

/** A surface (e.g. the template editor) can claim chat commands while mounted.
 *  Return a reply to show that the command was carried out, or null to let the
 *  generic responder handle it. */
export type ChatCommandResult = {
  text: string;
  steps?: { label: string; detail?: string }[];
} | null;
export type ChatCommandHandler = (text: string) => ChatCommandResult;

interface ChatContextValue {
  mode: ChatMode;
  setMode: (m: ChatMode) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  messages: ChatMessage[];
  send: (text: string, attachments?: string[]) => void;
  /** Open a proposal in the conversation for full detail + confirm. */
  inspect: (proposal: Proposal, handlers: ProposalHandlers) => void;
  getHandlers: (proposalId: string) => ProposalHandlers | undefined;
  /** Let the active surface intercept chat commands (e.g. "map {{x}} to Y"). */
  registerCommandHandler: (fn: ChatCommandHandler | null) => void;
}

const ChatContext = React.createContext<ChatContextValue | null>(null);

export function useChat() {
  const ctx = React.useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = React.useState<ChatMode>("docked");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>(SEED_MESSAGES);
  const handlersRef = React.useRef<Record<string, ProposalHandlers>>({});
  const commandHandlerRef = React.useRef<ChatCommandHandler | null>(null);
  const counter = React.useRef(100);

  const nextId = () => `m${++counter.current}`;

  const registerCommandHandler = React.useCallback((fn: ChatCommandHandler | null) => {
    commandHandlerRef.current = fn;
  }, []);

  const send = React.useCallback((text: string, attachments?: string[]) => {
    const trimmed = text.trim();
    if (!trimmed && !(attachments && attachments.length)) return;
    const userId = nextId();
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: trimmed, attachments },
    ]);

    // Let the active surface (e.g. the open template editor) claim the command
    // and actually carry it out; fall back to the scripted responder otherwise.
    const replyId = nextId();
    const handled =
      !attachments?.length && trimmed ? commandHandlerRef.current?.(trimmed) ?? null : null;
    const reply: ChatMessage = handled
      ? { id: replyId, role: "assistant", text: handled.text, steps: handled.steps }
      : scriptReply(trimmed, replyId, attachments);
    window.setTimeout(() => {
      setMessages((prev) => [...prev, reply]);
    }, 550);
  }, []);

  const inspect = React.useCallback(
    (proposal: Proposal, handlers: ProposalHandlers) => {
      handlersRef.current[proposal.id] = handlers;
      // Open the right surface for the viewport: the docked panel on desktop,
      // the chat sheet on mobile. Never both (the sheet's backdrop would block
      // the desktop UI).
      const isDesktop =
        typeof window !== "undefined" &&
        window.matchMedia("(min-width: 1024px)").matches;
      if (isDesktop) {
        setMode((m) => (m === "collapsed" ? "docked" : m));
      } else {
        setMobileOpen(true);
      }
      setMessages((prev) => {
        // Avoid stacking duplicate detail cards for the same proposal back-to-back.
        const last = prev[prev.length - 1];
        if (last?.proposalId === proposal.id && last.role === "assistant") return prev;
        return [
          ...prev,
          {
            id: `inspect-${proposal.id}-${counter.current++}`,
            role: "assistant",
            text: `Here's the full detail on ${proposal.id}. Review the parsed fields and validation, then confirm when you're ready.`,
            proposalId: proposal.id,
          },
        ];
      });
    },
    [],
  );

  const getHandlers = React.useCallback(
    (proposalId: string) => handlersRef.current[proposalId],
    [],
  );

  const value: ChatContextValue = {
    mode,
    setMode,
    mobileOpen,
    setMobileOpen,
    messages,
    send,
    inspect,
    getHandlers,
    registerCommandHandler,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

/** Tiny keyword-driven responder so the demo conversation feels alive. */
function scriptReply(input: string, id: string, attachments?: string[]): ChatMessage {
  const t = input.toLowerCase();
  if (attachments && attachments.length) {
    return {
      id,
      role: "assistant",
      steps: [
        { label: `Read ${attachments.length} document${attachments.length > 1 ? "s" : ""}`, detail: attachments.join(", ") },
        { label: "Extracted principal, obligee & penal sum" },
      ],
      text: "I've read the document and pulled the key fields. I can open a submission from this, match the obligee-approved form, and draft the package — then bring it to you to confirm. Want me to start the intake?",
    };
  }
  if (t.includes("renew")) {
    return {
      id,
      role: "assistant",
      steps: [
        { label: "Checked the 90-day renewal window" },
        { label: "Found 23 bonds · 18 prepared · 5 exceptions" },
      ],
      text: "23 bonds renew in the next 90 days. I've drafted continuation certificates for the 18 clean ones — $48,950 in premium, ready for a single bulk confirm. The 5 exceptions need a look; the most urgent is Sierra Mechanical, whose indemnity lapses before the renewed term.",
    };
  }
  if (t.includes("compliance") || t.includes("t-list") || t.includes("federal")) {
    return {
      id,
      role: "assistant",
      steps: [
        { label: "Ran Treasury Circular 570 check" },
        { label: "Verified underwriting limits" },
      ],
      text: "On federal bonds I check the surety against the Treasury's approved list and confirm its underwriting limit clears the penal sum. If a named carrier falls short, I hold the submission and propose a T-listed alternative — you confirm the swap. Nothing binds without you.",
    };
  }
  if (
    t.includes("map") ||
    t.includes("merge") ||
    t.includes("token") ||
    t.includes("template") ||
    t.includes("document")
  ) {
    return {
      id,
      role: "assistant",
      steps: [
        { label: "Opened the document template" },
        { label: "Scanned for {{merge fields}}" },
      ],
      text: "Each {{token}} in a template maps to an intake-form field or a system value — that's how the document fills itself. Open a template from a bond type's Documents tab, then map each field on the right, or hit Auto-map and I'll match them for you. Tell me which token to map and what to, and I'll set it.",
    };
  }
  if (t.includes("draft") || t.includes("bond")) {
    return {
      id,
      role: "assistant",
      steps: [{ label: "Opened a new submission shell" }],
      text: "Tell me the principal, obligee and penal sum — or forward the request — and I'll classify the bond, match the obligee-approved form, check carrier appetite and draft it for your signature. I'll stop for your confirm before anything binds.",
    };
  }
  return {
    id,
    role: "assistant",
    steps: [{ label: "Searched the book & the desks" }],
    text: "I can intake requests, prepare submissions, draft documents, run renewals and compliance, and reconcile the books — then I bring anything consequential to you for a confirm. What would you like me to take on?",
  };
}
