import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * A small "ⓘ" affordance that explains a feature on hover/focus. Used in place
 * of verbose page intros to keep surfaces clean while still teaching the UI.
 */
export function InfoTip({
  children,
  side = "top",
  className,
}: {
  children: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label="More information"
            className={cn(
              "inline-flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground/60 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none",
              className,
            )}
          >
            <Info className="size-[0.9rem]" />
          </button>
        }
      />
      <TooltipContent side={side} className="max-w-[19rem] text-pretty leading-snug">
        {children}
      </TooltipContent>
    </Tooltip>
  );
}
