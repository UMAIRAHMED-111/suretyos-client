import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { InfoTip } from "./info-tip";

interface Crumb {
  label: string;
  href?: string;
}

export function PageHeader({
  icon: Icon,
  title,
  crumbs,
  info,
  children,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  crumbs?: Crumb[];
  info?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/85 px-5 backdrop-blur sm:px-6",
        className,
      )}
    >
      {Icon && <Icon className="size-[1.15rem] shrink-0 text-muted-foreground" />}
      <div className="flex min-w-0 items-center gap-1.5">
        {crumbs?.map((c) => (
          <span key={c.label} className="flex min-w-0 items-center gap-1.5">
            {c.href ? (
              <Link
                href={c.href}
                className="truncate text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {c.label}
              </Link>
            ) : (
              <span className="truncate text-[0.9375rem] font-medium text-muted-foreground">
                {c.label}
              </span>
            )}
            <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" />
          </span>
        ))}
        <h1 className="truncate text-[0.9375rem] font-semibold text-foreground">
          {title}
        </h1>
        {info && <InfoTip>{info}</InfoTip>}
      </div>
      {children && <div className="ml-auto flex items-center gap-2">{children}</div>}
    </header>
  );
}
