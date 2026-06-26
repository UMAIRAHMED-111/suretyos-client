"use client";

import { cn } from "@/lib/utils";
import { useChat } from "./chat-provider";

/** The center page area. Hidden when the chat is expanded to full. */
export function MainArea({ children }: { children: React.ReactNode }) {
  const { mode } = useChat();
  return (
    <main
      className={cn(
        "min-w-0 flex-1 overflow-hidden",
        mode === "full" && "hidden",
      )}
    >
      {children}
    </main>
  );
}
