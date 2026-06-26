import Image from "next/image";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/chat-data";
import { ToolSteps } from "./tool-step";
import { ChatProposalCard } from "./chat-proposal-card";
import mark from "../../../../public/brand/mark-512.png";

export function ChatMessageView({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex flex-col items-end gap-1.5">
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex max-w-[85%] flex-wrap justify-end gap-1.5">
            {message.attachments.map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[0.75rem] shadow-[var(--shadow-card)]"
              >
                <FileText className="size-3.5 shrink-0 text-info-ink" />
                <span className="max-w-[12rem] truncate text-foreground">{name}</span>
              </span>
            ))}
          </div>
        )}
        {message.text && (
          <div className="max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-3.5 py-2.5 text-[0.875rem] leading-relaxed text-secondary-foreground">
            {message.text}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex gap-2.5">
      <Image
        src={mark}
        alt=""
        width={26}
        height={26}
        className="mt-0.5 size-[1.625rem] shrink-0 rounded-[28%] ring-1 ring-black/5"
      />
      <div className="min-w-0 flex-1 space-y-2.5">
        {message.steps && message.steps.length > 0 && (
          <ToolSteps steps={message.steps} />
        )}
        {message.text && (
          <p
            className={cn(
              "text-[0.9375rem] leading-relaxed text-foreground/90",
            )}
          >
            {message.text}
          </p>
        )}
        {message.proposalId && <ChatProposalCard proposalId={message.proposalId} />}
      </div>
    </div>
  );
}
