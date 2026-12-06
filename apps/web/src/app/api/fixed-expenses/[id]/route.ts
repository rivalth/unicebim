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
import { updateFixedExpenseBodySchema } from "@unicebim/shared/schemas/fixed-expenses";
import { deleteFixedExpense, updateFixedExpense } from "@/services/fixed-expense.service";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * PATCH /api/fixed-expenses/[id]
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/fixed-expenses/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz sabit gider kimliği.");
  }

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = updateFixedExpenseBodySchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "fixed_expenses.write", ip, userId: user.id }),
    policy: rateLimitPolicies["fixed_expenses.write"],
    requestId,
    context: { route: "/api/fixed-expenses/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const fixedExpense = await updateFixedExpense(id, parsed.data, requestId);
  if (!fixedExpense) {
    return notFound(requestId, "Sabit gider bulunamadı veya güncellenemedi.");
  }

  const res = jsonOk({ fixedExpense }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * DELETE /api/fixed-expenses/[id]
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/fixed-expenses/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!uuidSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz sabit gider kimliği.");
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "fixed_expenses.write", ip, userId: user.id }),
    policy: rateLimitPolicies["fixed_expenses.write"],
    requestId,
    context: { route: "/api/fixed-expenses/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const deleted = await deleteFixedExpense(id, requestId);
  if (!deleted) {
    return internalError(requestId, "Sabit gider silinemedi.");
  }

  const res = jsonOk({ deleted: true, id }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
