import { cn } from "@/lib/utils";
import { DESKS, type DeskId } from "@/lib/desks";

export function DeskBadge({
  desk,
  className,
}: {
  desk: DeskId;
  className?: string;
}) {
  const meta = DESKS[desk];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md bg-secondary px-2 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-secondary-foreground",
        className,
      )}
    >
      <Icon className="size-3.5" />
      {meta.label}
    </span>
  );
}

export function ConfidenceTag({
  confidence,
}: {
  confidence: "high" | "medium" | "review";
}) {
  if (confidence === "review") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-warning-ink">
        <span className="size-1.5 rounded-full bg-warning" />
        Needs review
      </span>
    );
  }
  const label = confidence === "high" ? "High confidence" : "Medium confidence";
  return (
    <span className="inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-muted-foreground">
      <span className="flex items-center gap-0.5" aria-hidden>
        <span className="h-2.5 w-1 rounded-full bg-confirm" />
        <span
          className={cn(
            "h-2.5 w-1 rounded-full",
            confidence === "high" ? "bg-confirm" : "bg-confirm/35",
          )}
        />
        <span
          className={cn(
            "h-2.5 w-1 rounded-full",
            confidence === "high" ? "bg-confirm" : "bg-border",
          )}
        />
      </span>
      {label}
    </span>
  );
}
