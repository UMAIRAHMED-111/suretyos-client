"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A real third-party brand logo, fetched live by domain (Google's favicon
 * service), with a tasteful monogram fallback if it fails to load. Used for the
 * integrations gallery so Slack / Gmail / Liberty Mutual / AMS360 etc. look real
 * without hand-drawing any SVGs.
 */
export function BrandLogo({
  domain,
  name,
  size = 40,
  className,
}: {
  domain: string;
  name: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const src = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {failed ? (
        <span
          className="flex size-full items-center justify-center bg-secondary font-semibold text-secondary-foreground"
          style={{ fontSize: size * 0.4 }}
          aria-hidden
        >
          {name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase()}
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={size * 0.6}
          height={size * 0.6}
          loading="lazy"
          onError={() => setFailed(true)}
          style={{ width: size * 0.6, height: size * 0.6 }}
        />
      )}
    </span>
  );
}
