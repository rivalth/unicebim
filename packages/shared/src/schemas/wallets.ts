import { z } from "zod";

import { nonNegativeMoneySchema, positiveMoneySchema, uuidSchema } from "./common";

export const createWalletSchema = z.object({
  name: z.string().min(1, "Cüzdan adı gerekli.").max(50, "Cüzdan adı çok uzun."),
  balance: nonNegativeMoneySchema,
  isDefault: z.boolean().optional(),
});

export const updateWalletSchema = z.object({
  id: uuidSchema,
  name: z.string().min(1, "Cüzdan adı gerekli.").max(50, "Cüzdan adı çok uzun.").optional(),
  balance: nonNegativeMoneySchema.optional(),
  isDefault: z.boolean().optional(),
});

/** Body accepted by `PATCH /api/wallets/[id]` (id comes from the path). */
export const updateWalletBodySchema = z.object({
  name: z.string().min(1, "Cüzdan adı gerekli.").max(50, "Cüzdan adı çok uzun.").optional(),
  balance: nonNegativeMoneySchema.optional(),
  isDefault: z.boolean().optional(),
});

export const deleteWalletSchema = z.object({
  id: uuidSchema,
});

export const transferBetweenWalletsSchema = z.object({
  fromWalletId: uuidSchema,
  toWalletId: uuidSchema,
  amount: positiveMoneySchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seçin."),
});

export type CreateWalletFormInput = z.input<typeof createWalletSchema>;
export type CreateWalletInput = z.infer<typeof createWalletSchema>;
export type UpdateWalletFormInput = z.input<typeof updateWalletSchema>;
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
export type UpdateWalletBodyInput = z.infer<typeof updateWalletBodySchema>;
export type DeleteWalletInput = z.infer<typeof deleteWalletSchema>;
export type TransferBetweenWalletsFormInput = z.input<typeof transferBetweenWalletsSchema>;
export type TransferBetweenWalletsInput = z.infer<typeof transferBetweenWalletsSchema>;
