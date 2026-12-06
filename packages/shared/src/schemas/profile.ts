import { z } from "zod";

export const updateProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Ad soyad en az 2 karakter olmalı.")
    .max(80, "Ad soyad en fazla 80 karakter olabilir.")
    .optional(),
  avatar_url: z.string().url("Geçersiz avatar URL'i.").optional().nullable(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
