"use client";

import * as React from "react";

interface SidebarCtx {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  toggle: () => void;
}

const Ctx = React.createContext<SidebarCtx | null>(null);

export function useSidebar() {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("useSidebar must be used within SidebarProvider");
  return c;
}

const KEY = "suretyos.sidebar.collapsed";

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsedState] = React.useState(false);

  React.useEffect(() => {
    if (window.localStorage.getItem(KEY) === "1") setCollapsedState(true);
  }, []);

  const setCollapsed = React.useCallback((v: boolean) => {
    setCollapsedState(v);
    window.localStorage.setItem(KEY, v ? "1" : "0");
  }, []);

  const value: SidebarCtx = {
    collapsed,
    setCollapsed,
    toggle: () => setCollapsed(!collapsed),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
