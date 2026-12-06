import { z } from "zod";

import { ALL_CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../categories";
import { positiveMoneySchema, ymdSchema } from "./common";

export const transactionTypeSchema = z.enum(["income", "expense"]);

export const transactionCategorySchema = z.enum(ALL_CATEGORIES as unknown as [string, ...string[]]);

const transactionFields = {
  amount: positiveMoneySchema,
  type: transactionTypeSchema,
  category: transactionCategorySchema,
  /**
   * Date-only string (YYYY-MM-DD). Stored as a UTC timestamp in Supabase.
   */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seçin."),
  /**
   * Optional description/note for the transaction. Max length: 500 characters.
   */
  description: z
    .string()
    .max(500, "Açıklama en fazla 500 karakter olabilir.")
    .optional()
    .nullable(),
  /**
   * Optional wallet ID for the transaction.
   */
  wallet_id: z.string().uuid("Geçerli bir cüzdan seçin.").optional().nullable(),
};

function refineCategoryMatchesType(
  val: { type: "income" | "expense"; category: string },
  ctx: z.RefinementCtx,
) {
  const isIncome = (INCOME_CATEGORIES as readonly string[]).includes(val.category);
  const isExpense = (EXPENSE_CATEGORIES as readonly string[]).includes(val.category);

  if (val.type === "income" && !isIncome) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Gelir için geçerli bir kategori seçin.",
      path: ["category"],
    });
  }

  if (val.type === "expense" && !isExpense) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Gider için geçerli bir kategori seçin.",
      path: ["category"],
    });
  }
}

export const createTransactionSchema = z
  .object(transactionFields)
  .superRefine(refineCategoryMatchesType);

export const transactionIdSchema = z.string().uuid();

export const updateTransactionSchema = z
  .object({ id: transactionIdSchema, ...transactionFields })
  .superRefine(refineCategoryMatchesType);

export const deleteTransactionSchema = z.object({
  id: transactionIdSchema,
});

/** Body accepted by `PATCH /api/transactions/[id]` (id comes from the path). */
export const updateTransactionBodySchema = z
  .object(transactionFields)
  .superRefine(refineCategoryMatchesType);

export const updateMonthlyBudgetGoalSchema = z.object({
  monthlyBudgetGoal: z
    .preprocess((val) => {
      if (val === "" || val == null) return null;
      if (typeof val === "number") return val;
      if (typeof val === "string") return Number(val.replace(",", "."));
      return val;
    }, z.number().finite().positive().nullable())
    .optional(),
  nextIncomeDate: z
    .preprocess((val) => {
      if (val === "" || val == null) return null;
      return val;
    }, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seçin.").nullable())
    .optional(),
  mealPrice: z
    .preprocess((val) => {
      if (val === "" || val == null) return null;
      if (typeof val === "number") return val;
      if (typeof val === "string") return Number(val.replace(",", "."));
      return val;
    }, z.number().finite().positive("Yemek fiyatı 0'dan büyük olmalı.").nullable())
    .optional(),
});

export const transactionQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  category: z.string().optional(),
  type: transactionTypeSchema.optional(),
  limit: z.number().int().min(1).max(200).optional(),
  cursor: z.string().optional(),
});

export type CreateTransactionFormInput = z.input<typeof createTransactionSchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type TransactionType = z.infer<typeof transactionTypeSchema>;
export type UpdateTransactionFormInput = z.input<typeof updateTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type UpdateTransactionBodyInput = z.infer<typeof updateTransactionBodySchema>;
export type DeleteTransactionInput = z.infer<typeof deleteTransactionSchema>;
export type UpdateMonthlyBudgetGoalFormInput = z.input<typeof updateMonthlyBudgetGoalSchema>;
export type UpdateMonthlyBudgetGoalInput = z.infer<typeof updateMonthlyBudgetGoalSchema>;
export type TransactionQueryInput = z.infer<typeof transactionQuerySchema>;
