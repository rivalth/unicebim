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
import { createSubscriptionSchema } from "@/features/subscriptions/schemas";
import {
  createSubscription,
  getMonthlySubscriptionsTotal,
  getSubscriptions,
  getUpcomingSubscriptionRenewals,
} from "@/services/subscription.service";

/**
 * GET /api/subscriptions
 *
 * Subscriptions plus the two derived values the UI always shows next to them:
 * upcoming renewals (7 days) and the monthly cost of active subscriptions.
 */
export async function GET(request: NextRequest) {
  const guard = await guardApiRequest(request, { route: "/api/subscriptions" });
  if (!guard.ok) return guard.response;

  const { requestId } = guard.context;

  const [subscriptions, upcomingRenewals, monthlyTotal] = await Promise.all([
    getSubscriptions(requestId),
    getUpcomingSubscriptionRenewals(7, requestId),
    getMonthlySubscriptionsTotal(requestId),
  ]);

  const res = jsonOk({ subscriptions, upcomingRenewals, monthlyTotal }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * POST /api/subscriptions
 */
export async function POST(request: NextRequest) {
  const guard = await guardApiRequest(request, {
    route: "/api/subscriptions",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = createSubscriptionSchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "subscriptions.write", ip, userId: user.id }),
    policy: rateLimitPolicies["subscriptions.write"],
    requestId,
    context: { route: "/api/subscriptions", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const subscription = await createSubscription(parsed.data, requestId);
  if (!subscription) {
    return internalError(requestId, "Abonelik oluşturulamadı.");
  }

  const res = jsonOk({ subscription }, requestId, { status: 201 });
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
