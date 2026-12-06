import "server-only";

import { createClient } from "@supabase/supabase-js";

import { envPublic } from "@/lib/env/public";
import { logger } from "@/lib/logger";
import type { Database } from "@/lib/supabase/types";

export type DeleteAccountResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "failed"; message: string };

/**
 * Permanently delete an account and everything attached to it.
 *
 * Deleting the auth user is enough: `profiles.id` references `auth.users(id)`
 * with `ON DELETE CASCADE`, and every table hangs off `profiles`, so wallets,
 * transactions, subscriptions, payments and fixed expenses go with it.
 *
 * Both app stores require this to be available in-app and from the web, so the
 * same function backs the web action, the API route and the mobile screen.
 */
export async function deleteAccountCompletely(
  userId: string,
  requestId: string,
): Promise<DeleteAccountResult> {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceKey) {
    logger.error("account.delete missing service role key", { requestId });
    return {
      ok: false,
      reason: "not_configured",
      message:
        "Hesap silme şu anda otomatik yapılamıyor. Lütfen destek adresine yaz; talebin en geç 30 gün içinde sonuçlandırılır.",
    };
  }

  const admin = createClient<Database>(envPublic.NEXT_PUBLIC_SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Storage objects are not covered by the database cascade, so avatars are
  // removed explicitly before the user record disappears.
  try {
    const { data: files } = await admin.storage.from("avatars").list(userId);

    if (files && files.length > 0) {
      await admin.storage
        .from("avatars")
        .remove(files.map((file) => `${userId}/${file.name}`));
    }
  } catch (error) {
    // A leftover avatar must not block the deletion of the account itself.
    logger.warn("account.delete avatar cleanup failed", {
      requestId,
      message: error instanceof Error ? error.message : "unknown",
    });
  }

  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    logger.error("account.delete failed", { requestId, message: error.message });
    return {
      ok: false,
      reason: "failed",
      message: "Hesap silinemedi. Lütfen tekrar dene veya destek adresine yaz.",
    };
  }

  logger.info("account.deleted", { requestId });
  return { ok: true };
}
