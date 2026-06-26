"use client";

import * as React from "react";
import { Menu, MessagesSquare } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { RailBody } from "./desk-rail";
import { useChat } from "./chat/chat-provider";

export function MobileTopBar() {
  const [open, setOpen] = React.useState(false);
  const { setMobileOpen } = useChat();

  return (
    <>
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-sidebar px-4 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open navigation"
          onClick={() => setOpen(true)}
        >
          <Menu className="size-5" />
        </Button>
        <Logo />
        <Button
          variant="ghost"
          size="sm"
          aria-label="Open SuretyOS chat"
          onClick={() => setMobileOpen(true)}
          className="ml-auto h-9 gap-1.5 text-confirm hover:text-confirm"
        >
          <MessagesSquare className="size-4" />
          Ask
        </Button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[17rem] gap-0 border-sidebar-border p-0"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <RailBody onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
