import type { NextRequest } from "next/server";

import { getRequestId } from "@/lib/http/request-id";
import { corsPreflight, guardApiRequest } from "@/lib/http/api-guards";
import { readJsonBody } from "@/lib/http/request";
import { internalError, invalidPayload, jsonOk, unauthorized } from "@/lib/http/response";
import {
  buildRateLimitKey,
  enforceRateLimit,
  getClientIp,
  rateLimitPolicies,
} from "@/lib/security/rate-limit";
import { createPaymentSchema } from "@/features/payments/schemas";
import { createPayment, getUpcomingPaymentsWithAnalysis } from "@/services/payment.service";
import { getCachedUser } from "@/lib/supabase/server";

/**
 * GET /api/payments
 * 
 * Get all upcoming payments for the current user with analysis data.
 * 
 * Returns: Array of payments with days_until_due and total_unpaid_amount
 */
export async function GET(request: NextRequest) {
  const requestId = getRequestId(request.headers);

  const user = await getCachedUser();
  if (!user) {
    return unauthorized(requestId);
  }

  try {
    const payments = await getUpcomingPaymentsWithAnalysis(requestId);

    return jsonOk(
      {
        data: payments,
        meta: {
          requestId,
          count: payments.length,
        },
      },
      requestId
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return internalError(requestId, message);
  }
}

/**
 * POST /api/payments
 *
 * Create an upcoming payment for the current user.
 */
export async function POST(request: NextRequest) {
  const guard = await guardApiRequest(request, {
    route: "/api/payments",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = createPaymentSchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "payments.write", ip, userId: user.id }),
    policy: rateLimitPolicies["payments.write"],
    requestId,
    context: { route: "/api/payments", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const payment = await createPayment(parsed.data, requestId);
  if (!payment) {
    return internalError(requestId, "Ödeme oluşturulamadı.");
  }

  const res = jsonOk({ payment }, requestId, { status: 201 });
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
