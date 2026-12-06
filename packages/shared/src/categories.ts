export const INCOME_CATEGORIES = ["KYK/Burs", "Aile Harçlığı", "Freelance/Ek İş", "Diğer"] as const;

export const EXPENSE_CATEGORIES = [
  "Sosyal/Keyif",
  "Beslenme",
  "Ulaşım",
  "Sabitler",
  "Okul",
  "Diğer",
] as const;

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type TransactionCategory = IncomeCategory | ExpenseCategory;

// Combine categories and remove duplicates (e.g., "Diğer" appears in both income and expense)
export const ALL_CATEGORIES: readonly TransactionCategory[] = Array.from(
  new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]),
) as readonly TransactionCategory[];

export function isIncomeCategory(category: string): category is IncomeCategory {
  return (INCOME_CATEGORIES as readonly string[]).includes(category);
}

export function isExpenseCategory(category: string): category is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(category);
}

/**
 * One hue per category, shared by web and mobile so a category reads the same
 * way in a chart, a list row and a picker. Icons stay platform-specific
 * (lucide on web, Ionicons on mobile).
 */
export const CATEGORY_COLORS: Record<string, string> = {
  // expense
  "Sosyal/Keyif": "#E879F9",
  Beslenme: "#FBBF24",
  Ulaşım: "#38BDF8",
  Sabitler: "#A78BFA",
  Okul: "#34D399",
  // income
  "KYK/Burs": "#22D3EE",
  "Aile Harçlığı": "#F472B6",
  "Freelance/Ek İş": "#60A5FA",
  // both
  Diğer: "#94A3B8",
};

export function categoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? "#94A3B8";
}
