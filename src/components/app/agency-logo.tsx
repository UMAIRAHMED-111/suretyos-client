import { cn } from "@/lib/utils";

/**
 * Brand mark for the (fictional) customer agency "Keystone Surety Partners".
 * A keystone emblem — the agency's namesake — in a distinct slate-indigo so it
 * reads as a real customer's logo, separate from SuretyOS's navy + teal.
 *
 * This is deliberate brand imagery for the seeded demo agency, not a UI icon;
 * product icons still come from lucide.
 */
export function AgencyLogo({
  size = 34,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[0.5rem] ring-1 ring-black/10",
        className,
      )}
      style={{
        width: size,
        height: size,
        background:
          "linear-gradient(155deg, oklch(0.42 0.055 268), oklch(0.31 0.05 274))",
      }}
      aria-hidden
    >
      <svg
        width={size * 0.55}
        height={size * 0.55}
        viewBox="0 0 24 24"
        fill="none"
      >
        {/* keystone trapezoid — wider at the crown, tapering down */}
        <path
          d="M5 6.4 Q5 5 6.4 5 H17.6 Q19 5 19 6.4 L16.1 17.7 Q15.8 19 14.5 19 H9.5 Q8.2 19 7.9 17.7 Z"
          fill="oklch(0.96 0.018 85)"
        />
        {/* course line — the crown stone, drawn in the tile colour as a gap */}
        <path
          d="M6.3 9.6 H17.7"
          stroke="oklch(0.35 0.05 271)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
