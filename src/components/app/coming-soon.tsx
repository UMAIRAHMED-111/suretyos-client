import Link from "next/link";
import { ArrowLeft, Hammer, type LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ComingSoon({
  title,
  surface,
  description,
  icon: Icon,
}: {
  title: string;
  surface: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-6">
        <Icon className="size-[1.15rem] text-muted-foreground" />
        <h1 className="text-[0.9375rem] font-semibold text-foreground">{title}</h1>
      </header>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="max-w-md text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-xl bg-confirm-subtle text-confirm">
            <Hammer className="size-6" />
          </span>
          <h2 className="mt-5 text-balance font-serif text-2xl font-medium tracking-[-0.01em] text-foreground">
            {surface}
          </h2>
          <p className="mt-2 text-pretty text-[0.9375rem] leading-relaxed text-muted-foreground">
            {description}
          </p>
          <p className="mt-4 text-[0.8125rem] text-muted-foreground">
            This surface is next on the prototype build list. The Operator Console
            is live now.
          </p>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-6 gap-1.5 px-4",
            )}
          >
            <ArrowLeft className="size-4" />
            Back to Operator Console
          </Link>
        </div>
      </div>
    </div>
  );
}
