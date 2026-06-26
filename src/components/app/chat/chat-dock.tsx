"use client";

import * as React from "react";
import Image from "next/image";
import { Maximize2, Minimize2, PanelRightClose } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChat } from "./chat-provider";
import { ChatMessageView } from "./chat-message";
import { ChatComposer } from "./chat-composer";
import { CHAT_GREETING } from "@/lib/chat-data";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import mark from "../../../../public/brand/mark-512.png";

export function ChatDock() {
  const { mode, mobileOpen, setMobileOpen } = useChat();

  return (
    <>
      {/* Desktop: collapsed launcher OR docked/full panel */}
      {mode === "collapsed" ? (
        <CollapsedLauncher />
      ) : (
        <aside
          className={cn(
            "hidden h-dvh shrink-0 border-l border-border bg-background lg:flex lg:flex-col",
            mode === "full" ? "flex-1" : "w-[26rem]",
          )}
        >
          <ChatBody full={mode === "full"} />
        </aside>
      )}

      {/* Mobile: chat in a right sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full gap-0 p-0 sm:max-w-md"
        >
          <SheetTitle className="sr-only">SuretyOS chat</SheetTitle>
          <ChatBody mobile />
        </SheetContent>
      </Sheet>
    </>
  );
}

function CollapsedLauncher() {
  const { setMode } = useChat();
  return (
    <aside className="hidden h-dvh w-14 shrink-0 flex-col items-center border-l border-border bg-sidebar py-4 lg:flex">
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={() => setMode("docked")}
              aria-label="Open SuretyOS chat"
              className="group flex flex-col items-center gap-2"
            >
              <span className="relative flex size-9 items-center justify-center rounded-xl bg-card shadow-[var(--shadow-card)] ring-1 ring-border transition-transform group-hover:scale-105">
                <Image src={mark} alt="" width={22} height={22} className="rounded-[28%]" />
                <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-confirm ring-2 ring-sidebar" />
              </span>
            </button>
          }
        />
        <TooltipContent side="left">Ask SuretyOS</TooltipContent>
      </Tooltip>
      <span
        className="mt-3 text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted-foreground"
        style={{ writingMode: "vertical-rl" }}
      >
        Ask SuretyOS
      </span>
    </aside>
  );
}

function ChatBody({ full = false, mobile = false }: { full?: boolean; mobile?: boolean }) {
  const { messages, send, setMode, setMobileOpen } = useChat();
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const fewMessages = messages.length <= 2;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Image src={mark} alt="" width={22} height={22} className="rounded-[28%] ring-1 ring-black/5" />
          <span className="text-[0.9375rem] font-semibold text-foreground">
            SuretyOS
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-confirm-subtle px-2 py-0.5 text-[0.6875rem] font-medium text-confirm">
            <span className="relative flex size-1.5" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-confirm opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex size-1.5 rounded-full bg-confirm" />
            </span>
            Working
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          {!mobile && (
            <>
              <IconBtn
                label={full ? "Restore" : "Expand"}
                onClick={() => setMode(full ? "docked" : "full")}
              >
                {full ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </IconBtn>
              <IconBtn label="Collapse" onClick={() => setMode("collapsed")}>
                <PanelRightClose className="size-4" />
              </IconBtn>
            </>
          )}
        </div>
      </header>

      {/* Thread */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div
          className={cn(
            "mx-auto w-full px-4 py-5",
            full ? "max-w-2xl px-6 py-8" : "max-w-none",
          )}
        >
          {/* Greeting */}
          <div className={cn("mb-5", full && "mb-8 text-center")}>
            <h2
              className={cn(
                "text-balance font-serif font-medium tracking-[-0.01em] text-foreground",
                full ? "text-3xl" : "text-xl",
              )}
            >
              {CHAT_GREETING.heading}
            </h2>
            <p className={cn("mt-1.5 text-pretty text-sm text-muted-foreground", full && "mx-auto max-w-md")}>
              {CHAT_GREETING.sub}
            </p>
          </div>

          {/* Messages */}
          <div className="space-y-5">
            {messages.map((m) => (
              <ChatMessageView key={m.id} message={m} />
            ))}
          </div>
        </div>
      </div>

      {/* Composer */}
      <div className={cn("shrink-0 border-t border-border bg-background/60 p-3", full && "px-6 pb-6")}>
        <div className={cn("mx-auto w-full", full && "max-w-2xl")}>
          <ChatComposer
            onSend={(t, a) => {
              send(t, a);
              if (mobile) setMobileOpen(true);
            }}
            showQuickActions={fewMessages}
          />
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            {children}
          </button>
        }
      />
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}
