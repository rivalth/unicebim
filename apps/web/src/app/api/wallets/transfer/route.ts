import type { NextRequest } from "next/server";

import { corsPreflight, guardApiRequest } from "@/lib/http/api-guards";
import { readJsonBody } from "@/lib/http/request";
import { badRequest, invalidPayload, jsonOk, notFound } from "@/lib/http/response";
import {
  buildRateLimitKey,
  enforceRateLimit,
  getClientIp,
  rateLimitPolicies,
} from "@/lib/security/rate-limit";
import { transferBetweenWalletsSchema } from "@/features/wallets/schemas";
import { getWallets, transferBetweenWallets } from "@/services/wallet.service";

/**
 * POST /api/wallets/transfer
 *
 * Moves money between two wallets by writing an expense + income pair.
 * Returns the refreshed wallet list so clients don't need a second request.
 */
export async function POST(request: NextRequest) {
  const guard = await guardApiRequest(request, {
    route: "/api/wallets/transfer",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = transferBetweenWalletsSchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId,
    context: { route: "/api/wallets/transfer", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const result = await transferBetweenWallets(parsed.data, requestId);

  if (!result.ok) {
    if (result.reason === "not_found") {
      return notFound(requestId, result.message);
    }
    return badRequest(requestId, result.message);
  }

  const wallets = await getWallets(requestId);

  const res = jsonOk({ wallets }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
