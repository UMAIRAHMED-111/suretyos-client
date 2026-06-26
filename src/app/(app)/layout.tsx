import { Suspense } from "react";
import { DeskRail } from "@/components/app/desk-rail";
import { MobileTopBar } from "@/components/app/mobile-top-bar";
import { ChatProvider } from "@/components/app/chat/chat-provider";
import { ChatDock } from "@/components/app/chat/chat-dock";
import { MainArea } from "@/components/app/chat/main-area";
import { SidebarProvider } from "@/components/app/sidebar-provider";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
    <ChatProvider>
      <div className="flex h-dvh overflow-hidden bg-background">
        <Suspense
          fallback={
            <div className="hidden w-[17rem] shrink-0 border-r border-sidebar-border bg-sidebar lg:block" />
          }
        >
          <DeskRail className="hidden lg:flex" />
        </Suspense>

        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<div className="h-14 shrink-0 border-b border-border bg-sidebar lg:hidden" />}>
            <MobileTopBar />
          </Suspense>

          <div className="flex min-h-0 flex-1">
            <MainArea>{children}</MainArea>
            <ChatDock />
          </div>
        </div>
      </div>
    </ChatProvider>
    </SidebarProvider>
  );
}
