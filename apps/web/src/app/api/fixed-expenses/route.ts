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
import { createFixedExpenseSchema } from "@/features/fixed-expenses/schemas";
import { createFixedExpense, getFixedExpenses } from "@/services/fixed-expense.service";

/**
 * GET /api/fixed-expenses — list + monthly total.
 */
export async function GET(request: NextRequest) {
  const guard = await guardApiRequest(request, { route: "/api/fixed-expenses" });
  if (!guard.ok) return guard.response;

  const { requestId } = guard.context;
  const fixedExpenses = await getFixedExpenses(requestId);
  const total = fixedExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const res = jsonOk({ fixedExpenses, total }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

/**
 * POST /api/fixed-expenses
 */
export async function POST(request: NextRequest) {
  const guard = await guardApiRequest(request, {
    route: "/api/fixed-expenses",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = createFixedExpenseSchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "fixed_expenses.write", ip, userId: user.id }),
    policy: rateLimitPolicies["fixed_expenses.write"],
    requestId,
    context: { route: "/api/fixed-expenses", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const fixedExpense = await createFixedExpense(parsed.data, requestId);
  if (!fixedExpense) {
    return internalError(requestId, "Sabit gider oluşturulamadı.");
  }

  const res = jsonOk({ fixedExpense }, requestId, { status: 201 });
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
