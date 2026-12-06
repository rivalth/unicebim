import { z } from "zod";

/**
 * Public runtime config.
 *
 * Expo inlines `EXPO_PUBLIC_*` variables at build time, so they must be read as
 * static property accesses (no dynamic indexing).
 */

/**
 * `.env.example` şablonu doldurulmadığında istekler anlamsız bir
 * "Network request failed" ile düşer; bunu açılışta net bir mesaja çeviriyoruz.
 */
const isPlaceholder = (value: string) => /your-project|your-anon-key|<.+>/i.test(value);

const envSchema = z.object({
  API_URL: z.string().url("EXPO_PUBLIC_API_URL geçerli bir URL olmalı."),
  SUPABASE_URL: z
    .string()
    .url("EXPO_PUBLIC_SUPABASE_URL geçerli bir URL olmalı.")
    .refine((value) => !isPlaceholder(value), {
      message: "EXPO_PUBLIC_SUPABASE_URL hâlâ .env.example şablonundaki değer.",
    }),
  SUPABASE_ANON_KEY: z
    .string()
    .min(1, "EXPO_PUBLIC_SUPABASE_ANON_KEY gerekli.")
    .refine((value) => value.split(".").length === 3, {
      message: "EXPO_PUBLIC_SUPABASE_ANON_KEY bir Supabase anon JWT'si olmalı.",
    }),
});

const parsed = envSchema.safeParse({
  API_URL: process.env.EXPO_PUBLIC_API_URL,
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
});

if (!parsed.success) {
  // Never log the values themselves, only which keys are missing/invalid.
  console.error("Geçersiz ortam değişkenleri", parsed.error.flatten().fieldErrors);
  throw new Error(
    "Ortam değişkenleri eksik. apps/mobile/.env dosyasını .env.example'a göre doldur.",
  );
}

export const env = parsed.data;
