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
import { updatePaymentBodySchema } from "@unicebim/shared/schemas/payments";
import { deletePayment, updatePayment } from "@/services/payment.service";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * PATCH /api/payments/[id]
 *
 * Also used to (un)mark a payment as paid: `{ "is_paid": true }`.
 * `paid_at` is kept in sync with `is_paid`.
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/payments/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz ödeme kimliği.");
  }

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = updatePaymentBodySchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "payments.write", ip, userId: user.id }),
    policy: rateLimitPolicies["payments.write"],
    requestId,
    context: { route: "/api/payments/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const { is_paid: isPaid, ...rest } = parsed.data;

  const payment = await updatePayment(
    id,
    {
      ...rest,
      ...(isPaid === undefined
        ? {}
        : { is_paid: isPaid, paid_at: isPaid ? new Date().toISOString() : null }),
    },
    requestId,
  );

  if (!payment) {
    return notFound(requestId, "Ödeme bulunamadı veya güncellenemedi.");
  }

  const res = jsonOk({ payment }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * DELETE /api/payments/[id]
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/payments/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz ödeme kimliği.");
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "payments.write", ip, userId: user.id }),
    policy: rateLimitPolicies["payments.write"],
    requestId,
    context: { route: "/api/payments/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const deleted = await deletePayment(id, requestId);
  if (!deleted) {
    return internalError(requestId, "Ödeme silinemedi.");
  }

  const res = jsonOk({ deleted: true, id }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
