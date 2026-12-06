import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Compact metric tile: icon, label, value, optional link. Same shape as the
 * mobile dashboard's stat cards.
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
  tone = "default",
  className,
}: {
  icon?: ComponentType<{ className?: string }>;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  href?: string;
  tone?: "default" | "income" | "expense" | "warning";
  className?: string;
}) {
  const valueTone = {
    default: "text-foreground",
    income: "text-[hsl(var(--success))]",
    expense: "text-destructive",
    warning: "text-[hsl(var(--warning))]",
  }[tone];

  const iconTone = {
    default: "bg-accent text-accent-foreground",
    income: "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]",
    expense: "bg-destructive/10 text-destructive",
    warning: "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]",
  }[tone];

  const body = (
    <div
      className={cn(
        "flex h-full flex-col gap-2 rounded-[var(--radius)] border bg-card p-4 transition-colors",
        href ? "hover:border-primary/40 hover:bg-accent/40" : null,
        className,
      )}
    >
      <div className="flex items-center justify-between">
        {Icon ? (
          <span className={cn("flex size-9 items-center justify-center rounded-full", iconTone)}>
            <Icon className="size-4" />
          </span>
        ) : null}
        {href ? <ArrowUpRight className="size-4 text-muted-foreground" /> : null}
      </div>

      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={cn("text-2xl font-bold tracking-tight tabular-nums", valueTone)}>{value}</p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );

  if (!href) return body;

  return (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  );
}
