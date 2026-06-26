import { CircleCheck, TriangleAlert, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ValidationCheck } from "@/lib/console-data";

const STYLES = {
  pass: { Icon: CircleCheck, color: "text-confirm" },
  warn: { Icon: TriangleAlert, color: "text-warning-ink" },
  block: { Icon: ShieldAlert, color: "text-danger-ink" },
} as const;

export function ValidationStrip({
  checks,
  className,
  dense = false,
}: {
  checks: ValidationCheck[];
  className?: string;
  dense?: boolean;
}) {
  return (
    <ul
      className={cn("flex flex-col gap-1.5", className)}
      aria-label="Validation checks"
    >
      {checks.map((check, i) => {
        const { Icon, color } = STYLES[check.kind];
        return (
          <li
            key={i}
            className={cn(
              "flex items-start gap-2",
              dense ? "text-[0.8125rem]" : "text-sm",
              check.kind === "block" ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className={cn("mt-0.5 size-4 shrink-0", color)} />
            <span className="text-pretty leading-snug">{check.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
