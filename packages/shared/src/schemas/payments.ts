import { z } from "zod";

import { positiveMoneySchema, uuidSchema, ymdSchema } from "./common";

export const createPaymentSchema = z.object({
  name: z.string().min(1, "Ödeme adı gereklidir.").max(200, "Ödeme adı çok uzun."),
  amount: positiveMoneySchema,
  due_date: ymdSchema.refine(
    (date) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const dueDate = new Date(date);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today;
    },
    { message: "Vade tarihi bugünden önce olamaz." },
  ),
});

export const updatePaymentSchema = z.object({
  id: uuidSchema,
  name: z.string().min(1, "Ödeme adı gereklidir.").max(200, "Ödeme adı çok uzun."),
  amount: positiveMoneySchema,
  due_date: ymdSchema,
  is_paid: z.boolean().optional(),
});

/** Body accepted by `PATCH /api/payments/[id]` (id comes from the path). */
export const updatePaymentBodySchema = z.object({
  name: z.string().min(1, "Ödeme adı gereklidir.").max(200, "Ödeme adı çok uzun.").optional(),
  amount: positiveMoneySchema.optional(),
  due_date: ymdSchema.optional(),
  is_paid: z.boolean().optional(),
});

export const deletePaymentSchema = z.object({
  id: uuidSchema,
});

export const markPaymentPaidSchema = z.object({
  id: uuidSchema,
  is_paid: z.boolean(),
});

export type CreatePaymentFormInput = z.input<typeof createPaymentSchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type UpdatePaymentFormInput = z.input<typeof updatePaymentSchema>;
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>;
export type UpdatePaymentBodyInput = z.infer<typeof updatePaymentBodySchema>;
export type DeletePaymentInput = z.infer<typeof deletePaymentSchema>;
export type MarkPaymentPaidInput = z.infer<typeof markPaymentPaidSchema>;
