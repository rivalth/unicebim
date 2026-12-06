import type { NextRequest } from "next/server";

import { corsPreflight, guardApiRequest } from "@/lib/http/api-guards";
import { badRequest, internalError, jsonOk } from "@/lib/http/response";
import { logger } from "@/lib/logger";
import { getUtcMonthRange, getUtcMonthRangeStrict } from "@/lib/month";
import { mapTransactionRow } from "@/lib/supabase/mappers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateMonthlySummary } from "@/features/transactions/summary";
import { getFixedExpenses } from "@/services/fixed-expense.service";
import { getUnpaidPaymentsTotal, getUpcomingPaymentsWithAnalysis } from "@/services/payment.service";
import { getProfile } from "@/services/profile.service";
import {
  getMonthlySubscriptionsTotal,
  getUpcomingSubscriptionRenewals,
} from "@/services/subscription.service";
import { getWallets } from "@/services/wallet.service";

const RECENT_TRANSACTIONS_LIMIT = 10;

/**
 * GET /api/dashboard?month=YYYY-MM
 *
 * Everything the mobile home screen needs in a single round trip: month totals,
 * wallets, upcoming payments/renewals, recent transactions and a category
 * breakdown. Mirrors what the web dashboard page renders.
 */
export async function GET(request: NextRequest) {
  const guard = await guardApiRequest(request, { route: "/api/dashboard" });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const monthParam = new URL(request.url).searchParams.get("month");
  const range = monthParam ? getUtcMonthRangeStrict(monthParam) : getUtcMonthRange(null);
  if (!range) {
    return badRequest(requestId, "Invalid month");
  }

  const supabase = await createSupabaseServerClient();

  const monthTransactionsPromise = supabase
    .from("transactions")
    .select("id, amount, type, category, date, description, wallet_id")
    .eq("user_id", user.id)
    .gte("date", range.start.toISOString())
    .lt("date", range.end.toISOString())
    .order("date", { ascending: false })
    .order("id", { ascending: false });

  const [
    monthTransactions,
    profile,
    wallets,
    fixedExpenses,
    subscriptionsMonthlyTotal,
    upcomingRenewals,
    unpaidPaymentsTotal,
    upcomingPayments,
  ] = await Promise.all([
    monthTransactionsPromise,
    getProfile(requestId),
    getWallets(requestId),
    getFixedExpenses(requestId),
    getMonthlySubscriptionsTotal(requestId),
    getUpcomingSubscriptionRenewals(7, requestId),
    getUnpaidPaymentsTotal(requestId),
    getUpcomingPaymentsWithAnalysis(requestId),
  ]);

  if (monthTransactions.error) {
    logger.error("api.dashboard.transactions select failed", {
      requestId,
      code: monthTransactions.error.code,
      message: monthTransactions.error.message,
    });
    return internalError(requestId, "Pano verileri alınamadı.");
  }

  const transactions = (monthTransactions.data ?? []).map(mapTransactionRow);
  const summary = calculateMonthlySummary(transactions);

  const breakdown = new Map<string, { total: number; count: number }>();
  for (const transaction of transactions) {
    if (transaction.type !== "expense") continue;
    const current = breakdown.get(transaction.category) ?? { total: 0, count: 0 };
    current.total += transaction.amount;
    current.count += 1;
    breakdown.set(transaction.category, current);
  }

  const categoryBreakdown = Array.from(breakdown.entries())
    .map(([category, value]) => ({ category, total: value.total, count: value.count }))
    .sort((a, b) => b.total - a.total);

  const res = jsonOk(
    {
      month: range.ym,
      summary,
      profile,
      wallets,
      totalBalance: wallets.reduce((sum, wallet) => sum + wallet.balance, 0),
      fixedExpensesTotal: fixedExpenses.reduce((sum, expense) => sum + expense.amount, 0),
      subscriptionsMonthlyTotal,
      unpaidPaymentsTotal,
      upcomingPayments,
      upcomingRenewals,
      recentTransactions: transactions.slice(0, RECENT_TRANSACTIONS_LIMIT),
      categoryBreakdown,
    },
    requestId,
  );
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
