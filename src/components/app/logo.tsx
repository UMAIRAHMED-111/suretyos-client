import Image from "next/image";
import { cn } from "@/lib/utils";
import mark from "../../../public/brand/mark-512.png";

interface LogoProps {
  /** Show the "SuretyOS" wordmark beside the mark. */
  withWordmark?: boolean;
  size?: number;
  className?: string;
}

/**
 * Brand lockup. The mark is the navy tile from the brand kit (the teal bar
 * inside it is the same "confirm pill" shape used as the signature control).
 */
export function Logo({ withWordmark = true, size = 30, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src={mark}
        alt="SuretyOS"
        width={size}
        height={size}
        priority
        className="rounded-[27%] shadow-sm ring-1 ring-black/5"
        style={{ width: size, height: size }}
      />
      {withWordmark && (
        <span className="text-[1.0625rem] font-semibold tracking-[-0.01em] text-foreground">
          Surety<span className="text-muted-foreground">OS</span>
        </span>
      )}
    </span>
  );
}
