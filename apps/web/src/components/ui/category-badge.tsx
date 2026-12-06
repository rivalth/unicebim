import { categoryColor } from "@unicebim/shared";

import { getCategoryMeta } from "@/features/transactions/category-meta";
import type { TransactionCategory } from "@/features/transactions/categories";
import { cn } from "@/lib/utils";

/**
 * Round category chip: lucide icon on a tinted circle. The hue comes from the
 * shared package, so a category looks identical on web and mobile.
 */
export function CategoryBadge({
  category,
  size = "md",
  className,
}: {
  category: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const meta = getCategoryMeta(category as TransactionCategory);
  const color = categoryColor(category);
  const Icon = meta?.Icon;

  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full",
        size === "sm" ? "size-8" : "size-10",
        className,
      )}
      style={{ backgroundColor: `${color}22`, color }}
      aria-hidden="true"
    >
      {Icon ? <Icon className={size === "sm" ? "size-4" : "size-5"} /> : null}
    </span>
  );
}

/** Tiny colour dot, for legends and breakdown rows. */
export function CategoryDot({ category }: { category: string }) {
  return (
    <span
      className="inline-block size-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: categoryColor(category) }}
      aria-hidden="true"
    />
  );
}
