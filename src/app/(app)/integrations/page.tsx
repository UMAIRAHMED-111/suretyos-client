"use client";

import * as React from "react";
import { toast } from "sonner";
import { Cable, Search, Check, Plug, RefreshCw, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/page-header";
import { BrandLogo } from "@/components/app/brand-logo";
import { Input } from "@/components/ui/input";
import {
  INTEGRATION_GROUPS,
  INTEGRATION_COUNT,
  type ConnStatus,
  type Connector,
} from "@/lib/integrations";

export default function IntegrationsPage() {
  const [statuses, setStatuses] = React.useState<Record<string, ConnStatus>>(() =>
    Object.fromEntries(
      INTEGRATION_GROUPS.flatMap((g) => g.connectors.map((c) => [c.name, c.status])),
    ),
  );
  const [q, setQ] = React.useState("");

  const connectedCount = Object.values(statuses).filter((s) => s === "connected").length;
  const query = q.trim().toLowerCase();

  const connect = (name: string) => {
    setStatuses((s) => ({ ...s, [name]: "connected" }));
    toast.success(`${name} connected`, { icon: <Check className="size-4 text-confirm" /> });
  };

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={Cable}
        title="Integrations"
        info="Connect your AMS, carrier panel, CRM, comms and accounting. SuretyOS works each tool for you once it's connected — it syncs into your systems, it doesn't replace them."
      >
        <span className="hidden text-[0.8125rem] text-muted-foreground sm:inline">
          <span className="font-mono tabular-nums text-foreground">{connectedCount}</span> of{" "}
          {INTEGRATION_COUNT} connected
        </span>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search integrations…"
              className="h-10 pl-9"
            />
          </div>

          <div className="mt-8 space-y-9">
            {INTEGRATION_GROUPS.map((group) => {
              const items = group.connectors.filter(
                (c) => !query || c.name.toLowerCase().includes(query),
              );
              if (items.length === 0) return null;
              return (
                <section key={group.title}>
                  <h3 className="text-[0.9375rem] font-semibold text-foreground">
                    {group.title}
                  </h3>
                  <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">
                    {group.subtitle}
                  </p>
                  <div className="mt-3 grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(16.5rem,1fr))]">
                    {items.map((c) => (
                      <ConnectorCard
                        key={c.name}
                        connector={c}
                        status={statuses[c.name]}
                        onConnect={() => connect(c.name)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ConnectorCard({
  connector,
  status,
  onConnect,
}: {
  connector: Connector;
  status: ConnStatus;
  onConnect: () => void;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-raised)]">
      <div className="flex items-start gap-3">
        <BrandLogo domain={connector.domain} name={connector.name} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="truncate text-[0.9375rem] font-semibold text-foreground">
              {connector.name}
            </h4>
          </div>
          <p className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-snug text-muted-foreground">
            {connector.blurb}
          </p>
        </div>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
        <StatusLabel status={status} stat={connector.stat} />
        <Action status={status} onConnect={onConnect} />
      </div>
    </div>
  );
}

function StatusLabel({ status, stat }: { status: ConnStatus; stat?: string }) {
  if (status === "connected") {
    return (
      <span className="flex min-w-0 items-center gap-1.5 text-[0.75rem] text-muted-foreground">
        <span className="relative flex size-1.5 shrink-0">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-confirm opacity-75 motion-reduce:hidden" />
          <span className="relative inline-flex size-1.5 rounded-full bg-confirm" />
        </span>
        <span className="truncate">{stat ?? "Connected"}</span>
      </span>
    );
  }
  if (status === "action") {
    return (
      <span className="flex items-center gap-1.5 text-[0.75rem] font-medium text-warning-ink">
        <span className="size-1.5 rounded-full bg-warning" />
        {stat ?? "Action needed"}
      </span>
    );
  }
  return <span className="text-[0.75rem] text-muted-foreground">Not connected</span>;
}

function Action({ status, onConnect }: { status: ConnStatus; onConnect: () => void }) {
  if (status === "connected") {
    return (
      <button
        type="button"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Settings2 className="size-3.5" />
        Manage
      </button>
    );
  }
  if (status === "action") {
    return (
      <button
        type="button"
        onClick={onConnect}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-warning-subtle px-2.5 py-1 text-[0.8125rem] font-medium text-warning-ink transition-colors hover:bg-warning/20"
      >
        <RefreshCw className="size-3.5" />
        Reconnect
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onConnect}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-confirm px-3 py-1 text-[0.8125rem] font-semibold text-confirm-foreground transition-colors hover:bg-confirm-hover"
    >
      <Plug className="size-3.5" />
      Connect
    </button>
  );
}
