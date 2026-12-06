import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type HeroTone = "brand" | "income" | "expense" | "warning";

const TONE_CLASSES: Record<HeroTone, string> = {
  brand: "bg-primary text-primary-foreground",
  income: "bg-[hsl(var(--success))] text-white",
  expense: "bg-destructive text-destructive-foreground",
  warning: "bg-[hsl(var(--warning))] text-white",
};

/**
 * The one loud surface per page: a flat brand-coloured block behind the number
 * that matters. Flat on purpose — the product uses no gradients.
 */
export function HeroCard({
  children,
  tone = "brand",
  className,
}: {
  children: ReactNode;
  tone?: HeroTone;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[calc(var(--radius)+0.35rem)] p-6 shadow-sm sm:p-7",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Small uppercase label used inside hero cards. */
export function HeroLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{children}</p>
  );
}

/** The headline number of a hero card. */
export function HeroValue({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl", className)}>
      {children}
    </p>
  );
}
