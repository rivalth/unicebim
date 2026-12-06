"use server";

import { cookies } from "next/headers";

import { logger } from "@/lib/logger";
import { enforceSameOriginForServerAction } from "@/lib/security/server-action";
import { createSupabaseServerClient, getCachedUser } from "@/lib/supabase/server";
import { deleteAccountCompletely } from "@/services/account.service";

export type DeleteAccountActionResult = { ok: true } | { ok: false; message: string };

/**
 * Deletes the signed-in user's account from the web app.
 *
 * The confirmation phrase is checked server-side as well as in the form: a
 * destructive, irreversible action should not depend on client state alone.
 */
export async function deleteAccountAction(
  confirmation: string,
): Promise<DeleteAccountActionResult> {
  const originCheck = await enforceSameOriginForServerAction("deleteAccountAction");
  if (!originCheck.ok) return { ok: false, message: "Geçersiz istek." };

  if (confirmation.trim().toLocaleUpperCase("tr") !== "HESABIMI SİL") {
    return { ok: false, message: "Onay metni eşleşmedi." };
  }

  const user = await getCachedUser();
  if (!user) return { ok: false, message: "Oturum açman gerekiyor." };

  const result = await deleteAccountCompletely(user.id, originCheck.requestId);
  if (!result.ok) return { ok: false, message: result.message };

  // The account is gone; clear the session cookies so the browser is not left
  // holding a token for a user that no longer exists.
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch (error) {
    logger.warn("account.delete signOut failed", {
      requestId: originCheck.requestId,
      message: error instanceof Error ? error.message : "unknown",
    });
  }

  const cookieStore = await cookies();
  for (const cookie of cookieStore.getAll()) {
    if (cookie.name.startsWith("sb-")) cookieStore.delete(cookie.name);
  }

  return { ok: true };
}
