import { z } from "zod";

import { positiveMoneySchema, uuidSchema } from "./common";

export const createFixedExpenseSchema = z.object({
  name: z.string().min(1, "Gider adı gereklidir.").max(100, "Gider adı çok uzun."),
  amount: positiveMoneySchema,
});

export const updateFixedExpenseSchema = z.object({
  id: uuidSchema,
  name: z.string().min(1, "Gider adı gereklidir.").max(100, "Gider adı çok uzun."),
  amount: positiveMoneySchema,
});

/** Body accepted by `PATCH /api/fixed-expenses/[id]` (id comes from the path). */
export const updateFixedExpenseBodySchema = z.object({
  name: z.string().min(1, "Gider adı gereklidir.").max(100, "Gider adı çok uzun."),
  amount: positiveMoneySchema,
});

export const deleteFixedExpenseSchema = z.object({
  id: uuidSchema,
});

export type CreateFixedExpenseFormInput = z.input<typeof createFixedExpenseSchema>;
export type CreateFixedExpenseInput = z.infer<typeof createFixedExpenseSchema>;
export type UpdateFixedExpenseFormInput = z.input<typeof updateFixedExpenseSchema>;
export type UpdateFixedExpenseInput = z.infer<typeof updateFixedExpenseSchema>;
export type UpdateFixedExpenseBodyInput = z.infer<typeof updateFixedExpenseBodySchema>;
export type DeleteFixedExpenseInput = z.infer<typeof deleteFixedExpenseSchema>;
