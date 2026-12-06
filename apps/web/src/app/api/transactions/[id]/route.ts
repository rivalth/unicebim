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
import { logger } from "@/lib/logger";
import { mapTransactionRow } from "@/lib/supabase/mappers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { transactionIdSchema, updateTransactionBodySchema } from "@/features/transactions/schemas";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * PATCH /api/transactions/[id] — update one transaction of the current user.
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/transactions/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!transactionIdSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz işlem kimliği.");
  }

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = updateTransactionBodySchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const date = new Date(parsed.data.date);
  if (!Number.isFinite(date.getTime())) {
    return badRequest(requestId, "Geçersiz tarih.");
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "tx.write", ip, userId: user.id }),
    policy: rateLimitPolicies["tx.write"],
    requestId,
    context: { route: "/api/transactions/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("transactions")
    .update({
      amount: parsed.data.amount,
      type: parsed.data.type,
      category: parsed.data.category,
      date: date.toISOString(),
      description: parsed.data.description?.trim() || null,
      wallet_id: parsed.data.wallet_id || null,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, amount, type, category, date, description, wallet_id")
    .maybeSingle();

  if (error) {
    logger.error("api.transactions.update failed", {
      requestId,
      code: error.code,
      message: error.message,
    });
    return internalError(requestId, "İşlem güncellenemedi.");
  }

  if (!data) {
    return notFound(requestId, "İşlem bulunamadı.");
  }

  const res = jsonOk({ transaction: mapTransactionRow(data) }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * DELETE /api/transactions/[id]
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  const guard = await guardApiRequest(request, {
    route: "/api/transactions/[id]",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;
  const { id } = await context.params;

  if (!transactionIdSchema.safeParse(id).success) {
    return badRequest(requestId, "Geçersiz işlem kimliği.");
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "tx.write", ip, userId: user.id }),
    policy: rateLimitPolicies["tx.write"],
    requestId,
    context: { route: "/api/transactions/[id]", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    logger.error("api.transactions.delete failed", {
      requestId,
      code: error.code,
      message: error.message,
    });
    return internalError(requestId, "İşlem silinemedi.");
  }

  if (!data) {
    return notFound(requestId, "İşlem bulunamadı.");
  }

  const res = jsonOk({ deleted: true, id }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
