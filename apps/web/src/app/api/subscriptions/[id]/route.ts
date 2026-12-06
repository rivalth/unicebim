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
import { uuidSchema } from "@unicebim/shared/schemas/common";
import { updateSubscriptionBodySchema } from "@unicebim/shared/schemas/subscriptions";
import { deleteSubscription, updateSubscription } from "@/services/subscription.service";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * PATCH /api/subscriptions/[id]
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/subscriptions/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz abonelik kimliği.");
  }

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = updateSubscriptionBodySchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "subscriptions.write", ip, userId: user.id }),
    policy: rateLimitPolicies["subscriptions.write"],
    requestId,
    context: { route: "/api/subscriptions/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const subscription = await updateSubscription(id, parsed.data, requestId);
  if (!subscription) {
    return notFound(requestId, "Abonelik bulunamadı veya güncellenemedi.");
  }

  const res = jsonOk({ subscription }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * DELETE /api/subscriptions/[id]
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/subscriptions/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz abonelik kimliği.");
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "subscriptions.write", ip, userId: user.id }),
    policy: rateLimitPolicies["subscriptions.write"],
    requestId,
    context: { route: "/api/subscriptions/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const deleted = await deleteSubscription(id, requestId);
  if (!deleted) {
    return internalError(requestId, "Abonelik silinemedi.");
  }

  const res = jsonOk({ deleted: true, id }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
