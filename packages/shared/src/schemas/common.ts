import { z } from "zod";

/**
 * Accepts numbers and locale-formatted strings ("12,50") and coerces to a number.
 * Shared by every money field across web forms and the mobile app.
 */
export const positiveMoneySchema = z.preprocess((val) => {
  if (typeof val === "number") return val;
  if (typeof val === "string") return Number(val.replace(",", "."));
  return val;
}, z.number().finite().positive("Tutar 0'dan büyük olmalı."));

export const nonNegativeMoneySchema = z.preprocess((val) => {
  if (typeof val === "number") return val;
  if (typeof val === "string") return Number(val.replace(",", "."));
  return val;
}, z.number().finite().nonnegative("Bakiye negatif olamaz."));

/** Date-only string (YYYY-MM-DD). Accepts `Date` instances too. */
export const ymdSchema = z.preprocess((val) => {
  if (val instanceof Date) return val.toISOString().split("T")[0];
  if (typeof val === "string") return val;
  return val;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Geçerli bir tarih seçin (YYYY-MM-DD)."));

export const uuidSchema = z.string().uuid();
