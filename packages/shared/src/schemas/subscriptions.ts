import { z } from "zod";

import { positiveMoneySchema, uuidSchema, ymdSchema } from "./common";

export const billingCycleSchema = z.enum(["monthly", "yearly"], {
  message: "Faturalama döngüsü 'monthly' veya 'yearly' olmalı.",
});

export const createSubscriptionSchema = z.object({
  name: z.string().min(1, "Abonelik adı gereklidir.").max(200, "Abonelik adı çok uzun."),
  amount: positiveMoneySchema,
  currency: z
    .string()
    .min(1, "Para birimi gereklidir.")
    .max(10, "Para birimi çok uzun.")
    .default("TL"),
  billing_cycle: billingCycleSchema,
  next_renewal_date: ymdSchema,
  icon_url: z.string().url("Geçersiz logo URL'i.").optional().nullable(),
  is_active: z.boolean().default(true),
});

const subscriptionUpdateFields = {
  name: z.string().min(1, "Abonelik adı gereklidir.").max(200, "Abonelik adı çok uzun.").optional(),
  amount: positiveMoneySchema.optional(),
  currency: z.string().min(1, "Para birimi gereklidir.").max(10, "Para birimi çok uzun.").optional(),
  billing_cycle: billingCycleSchema.optional(),
  next_renewal_date: ymdSchema.optional(),
  icon_url: z.string().url("Geçersiz logo URL'i.").optional().nullable(),
  is_active: z.boolean().optional(),
};

export const updateSubscriptionSchema = z.object({
  id: z.string().uuid("Geçersiz abonelik ID'si."),
  ...subscriptionUpdateFields,
});

/** Body accepted by `PATCH /api/subscriptions/[id]` (id comes from the path). */
export const updateSubscriptionBodySchema = z.object(subscriptionUpdateFields);

export const deleteSubscriptionSchema = z.object({
  id: uuidSchema,
});

export type BillingCycle = z.infer<typeof billingCycleSchema>;
export type CreateSubscriptionFormInput = z.input<typeof createSubscriptionSchema>;
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionFormInput = z.input<typeof updateSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
export type UpdateSubscriptionBodyInput = z.infer<typeof updateSubscriptionBodySchema>;
export type DeleteSubscriptionInput = z.infer<typeof deleteSubscriptionSchema>;
