import type { NextRequest } from "next/server";

import { corsPreflight, guardApiRequest } from "@/lib/http/api-guards";
import { readJsonBody } from "@/lib/http/request";
import { badRequest, internalError, invalidPayload, jsonOk, notFound } from "@/lib/http/response";
import {
  buildRateLimitKey,
  enforceRateLimit,
  getClientIp,
  rateLimitPolicies,
} from "@/lib/security/rate-limit";
import { updateWalletBodySchema } from "@unicebim/shared/schemas/wallets";
import { uuidSchema } from "@unicebim/shared/schemas/common";
import { deleteWallet, getWallet, updateWallet } from "@/services/wallet.service";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * GET /api/wallets/[id]
 */
export async function GET(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, { route: "/api/wallets/[id]" });
  if (!guard.ok) return guard.response;

  const { requestId } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz cüzdan kimliği.");
  }

  const wallet = await getWallet(id, requestId);
  if (!wallet) {
    return notFound(requestId, "Cüzdan bulunamadı.");
  }

  const res = jsonOk({ wallet }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * PATCH /api/wallets/[id]
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/wallets/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz cüzdan kimliği.");
  }

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = updateWalletBodySchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId,
    context: { route: "/api/wallets/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const wallet = await updateWallet(id, parsed.data, requestId);
  if (!wallet) {
    return notFound(requestId, "Cüzdan güncellenemedi veya bulunamadı.");
  }

  const res = jsonOk({ wallet }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * DELETE /api/wallets/[id]
 *
 * Only wallets with a zero balance can be deleted (enforced by the service).
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/wallets/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz cüzdan kimliği.");
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "wallets.write", ip, userId: user.id }),
    policy: rateLimitPolicies["wallets.write"],
    requestId,
    context: { route: "/api/wallets/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const deleted = await deleteWallet(id, requestId);
  if (!deleted) {
    return internalError(requestId, "Cüzdan silinemedi. Bakiye sıfır olmalı.");
  }

  const res = jsonOk({ deleted: true, id }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
