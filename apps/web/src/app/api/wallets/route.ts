import type { NextRequest } from "next/server";

import { corsPreflight, guardApiRequest } from "@/lib/http/api-guards";
import { readJsonBody } from "@/lib/http/request";
import { internalError, invalidPayload, jsonOk } from "@/lib/http/response";
import {
  buildRateLimitKey,
  enforceRateLimit,
  getClientIp,
  rateLimitPolicies,
} from "@/lib/security/rate-limit";
import { createWalletSchema } from "@/features/wallets/schemas";
import { createWallet, getWallets } from "@/services/wallet.service";

/**
 * GET /api/wallets — every wallet of the current user (default wallet first).
 */
export async function GET(request: NextRequest) {
  const guard = await guardApiRequest(request, { route: "/api/wallets" });
  if (!guard.ok) return guard.response;

  const { requestId } = guard.context;
  const wallets = await getWallets(requestId);

  const res = jsonOk({ wallets }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * POST /api/wallets — create a wallet.
 */
export async function POST(request: NextRequest) {
  const guard = await guardApiRequest(request, {
    route: "/api/wallets",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = createWalletSchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId,
    context: { route: "/api/wallets", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const wallet = await createWallet(
    { ...parsed.data, isDefault: parsed.data.isDefault ?? false },
    requestId,
  );

  if (!wallet) {
    return internalError(requestId, "Cüzdan oluşturulamadı.");
  }

  const res = jsonOk({ wallet }, requestId, { status: 201 });
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
