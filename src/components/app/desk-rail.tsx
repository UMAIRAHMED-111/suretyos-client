"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  PanelsTopLeft,
  BookOpenText,
  Users,
  SquareKanban,
  RefreshCw,
  Cable,
  ScrollText,
  Settings,
  Boxes,
  ClipboardList,
  LogOut,
  PanelLeftClose,
  Scale,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { AgencyLogo } from "./agency-logo";
import { ModeToggle } from "./mode-toggle";
import { useSidebar } from "./sidebar-provider";
import { DESK_GROUPS, DESKS } from "@/lib/desks";
import { AGENCY, CURRENT_USER, DESK_COUNTS, TODAY } from "@/lib/console-data";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

const NAV: NavItem[] = [
  { href: "/", label: "Operator Console", icon: PanelsTopLeft, badge: TODAY.needsYou },
  { href: "/bonds", label: "Bond Ledger", icon: BookOpenText },
  { href: "/principals", label: "Principals", icon: Users },
  { href: "/submissions", label: "Submissions", icon: SquareKanban },
  { href: "/renewals", label: "Renewals", icon: RefreshCw },
  { href: "/books", label: "Books", icon: Scale },
  { href: "/carriers", label: "Carriers", icon: ShieldCheck },
  { href: "/integrations", label: "Integrations", icon: Cable },
  { href: "/activity", label: "Agent Activity", icon: ScrollText },
  { href: "/bond-types", label: "Bond Types", icon: Boxes },
  { href: "/sops", label: "SOPs", icon: ClipboardList },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function DeskRail({ className }: { className?: string }) {
  const { collapsed } = useSidebar();
  if (collapsed) return <CollapsedRail className={className} />;
  return (
    <aside
      className={cn(
        "flex h-dvh w-[17rem] shrink-0 flex-col border-r border-sidebar-border bg-sidebar",
        className,
      )}
    >
      <RailBody collapsible />
    </aside>
  );
}

/** Rail content, reused by the desktop aside and the mobile drawer. */
export function RailBody({
  onNavigate,
  collapsible = false,
}: {
  onNavigate?: () => void;
  collapsible?: boolean;
} = {}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const activeDesk = params.get("desk");
  const { setCollapsed } = useSidebar();

  return (
    <div className="flex h-full flex-col bg-sidebar">
      {/* Brand + agency */}
      <div className="shrink-0 px-4 pt-5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <Logo />
          {collapsible && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label="Collapse sidebar"
                    onClick={() => setCollapsed(true)}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
                  >
                    <PanelLeftClose className="size-[1.05rem]" />
                  </button>
                }
              />
              <TooltipContent side="right">Collapse sidebar</TooltipContent>
            </Tooltip>
          )}
        </div>
        <div className="mt-4 flex items-center gap-2.5 rounded-lg bg-card/70 px-3 py-2.5 ring-1 ring-border/70">
          <AgencyLogo size={34} />
          <div className="min-w-0">
            <p className="truncate text-[0.8125rem] font-medium leading-tight text-foreground">
              {AGENCY.name}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              <span className="font-mono tabular-nums text-foreground/80">
                {AGENCY.activeBonds.toLocaleString()}
              </span>{" "}
              active bonds
            </p>
          </div>
        </div>
      </div>

      {/* Scrollable nav region */}
      <div className="min-h-0 flex-1 overflow-y-auto pb-3">
      {/* Primary navigation */}
      <nav className="px-3" aria-label="Primary">
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[0.875rem] font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-[1.05rem] shrink-0",
                      active
                        ? "text-confirm"
                        : "text-muted-foreground/80 group-hover:text-foreground",
                    )}
                  />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-confirm px-1.5 text-[0.6875rem] font-semibold tabular-nums text-confirm-foreground">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Desk filters */}
      <div className="mt-5 px-3">
        <div className="flex items-center justify-between px-2.5 pb-1.5">
          <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Desks
          </span>
          {activeDesk && (
            <Link
              href="/"
              className="text-[0.6875rem] font-medium text-confirm hover:underline"
            >
              Clear
            </Link>
          )}
        </div>
        <div className="space-y-3">
          {DESK_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-2.5 pb-1 text-[0.625rem] font-medium uppercase tracking-[0.07em] text-muted-foreground/60">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.desks.map((id) => {
                  const desk = DESKS[id];
                  const count = DESK_COUNTS[id];
                  const Icon = desk.icon;
                  const active = activeDesk === id;
                  return (
                    <li key={id}>
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Link
                              href={active ? "/" : `/?desk=${id}`}
                              onClick={onNavigate}
                              aria-pressed={active}
                              className={cn(
                                "group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[0.8125rem] transition-colors",
                                active
                                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                                  : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground",
                              )}
                            >
                              <Icon className="size-4 shrink-0 text-muted-foreground/80 group-hover:text-foreground" />
                              <span className="flex-1 truncate">{desk.label}</span>
                              {count ? (
                                <span className="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                                  {count}
                                </span>
                              ) : null}
                            </Link>
                          }
                        />
                        <TooltipContent side="right" className="max-w-[15rem]">
                          {desk.role}
                        </TooltipContent>
                      </Tooltip>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
      </div>

      {/* User + mode toggle */}
      <div className="flex shrink-0 items-center gap-2.5 border-t border-sidebar-border bg-sidebar px-4 py-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-[0.75rem] font-semibold text-primary-foreground">
          {CURRENT_USER.initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.8125rem] font-medium leading-tight text-foreground">
            {CURRENT_USER.name}
          </p>
          <p className="flex items-center gap-1 truncate text-[0.6875rem] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-confirm" />
            {CURRENT_USER.role}
          </p>
        </div>
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href="/login"
                onClick={onNavigate}
                aria-label="Log out"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
              >
                <LogOut className="size-[1.05rem]" />
              </Link>
            }
          />
          <TooltipContent side="top">Log out</TooltipContent>
        </Tooltip>
        <ModeToggle />
      </div>
    </div>
  );
}

/** The collapsed icon-only rail (desktop). */
function CollapsedRail({ className }: { className?: string }) {
  const pathname = usePathname();
  const { setCollapsed } = useSidebar();

  return (
    <aside
      className={cn(
        "flex h-dvh w-14 shrink-0 flex-col items-center border-r border-sidebar-border bg-sidebar py-4",
        className,
      )}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              aria-label="Expand sidebar"
              onClick={() => setCollapsed(false)}
              className="inline-flex items-center justify-center rounded-lg transition-transform hover:scale-105"
            >
              <Logo withWordmark={false} size={30} />
            </button>
          }
        />
        <TooltipContent side="right">Expand sidebar</TooltipContent>
      </Tooltip>

      <nav className="mt-5 flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto" aria-label="Primary">
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Tooltip key={item.href}>
              <TooltipTrigger
                render={
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                      active
                        ? "bg-sidebar-accent text-confirm"
                        : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-[1.1rem]" />
                    {item.badge ? (
                      <span className="absolute right-1 top-1 size-2 rounded-full bg-confirm ring-2 ring-sidebar" />
                    ) : null}
                  </Link>
                }
              />
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-1.5">
        <ModeToggle />
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href="/login"
                aria-label="Log out"
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
              >
                <LogOut className="size-[1.05rem]" />
              </Link>
            }
          />
          <TooltipContent side="right">Log out</TooltipContent>
        </Tooltip>
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-[0.6875rem] font-semibold text-primary-foreground">
          {CURRENT_USER.initials}
        </span>
      </div>
    </aside>
  );
}
