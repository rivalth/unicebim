import type { NextRequest } from "next/server";

import { needsOnboarding } from "@unicebim/shared";

import { corsPreflight, guardApiRequest } from "@/lib/http/api-guards";
import { internalError, jsonOk } from "@/lib/http/response";
import { deleteAccountCompletely } from "@/services/account.service";
import { getProfile } from "@/services/profile.service";
import { getWallets } from "@/services/wallet.service";

/**
 * GET /api/me
 *
 * Current session: authenticated user + profile row.
 * The mobile app calls this right after sign-in to validate the token.
 */
export async function GET(request: NextRequest) {
  const guard = await guardApiRequest(request, { route: "/api/me" });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const [profile, wallets] = await Promise.all([getProfile(requestId), getWallets(requestId)]);

  const res = jsonOk(
    {
      user: { id: user.id, email: user.email ?? null },
      profile,
      walletCount: wallets.length,
      needsOnboarding: needsOnboarding({ profile, walletCount: wallets.length }),
    },
    requestId,
  );
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * DELETE /api/me
 *
 * Permanently deletes the signed-in account and all of its data. Required by
 * both app stores for any app that lets users create an account.
 */
export async function DELETE(request: NextRequest) {
  const guard = await guardApiRequest(request, { route: "/api/me", requireCsrfCheck: true });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const result = await deleteAccountCompletely(user.id, requestId);

  if (!result.ok) {
    return internalError(requestId, result.message);
  }

  const res = jsonOk({ deleted: true, id: user.id }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
