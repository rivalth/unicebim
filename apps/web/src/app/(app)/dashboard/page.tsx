import Link from "next/link";
import Image from "next/image";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarClock,
  ChevronRight,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { HeroCard, HeroLabel, HeroValue } from "@/components/ui/hero-card";
import { PageHeader, SectionHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { ONBOARDING_SKIP_COOKIE } from "@/lib/onboarding";
import { AnimatedContainer } from "./animated-container";
import { calculateSmartBalance } from "@/features/dashboard/smart-balance";
import { MealIndex } from "@/features/dashboard/meal-index";
import { IncomeCountdown } from "@/features/dashboard/income-countdown";
import { SocialScore } from "@/features/dashboard/social-score";
import WalletsCarousel from "@/features/wallets/wallets-carousel";
import QuickAddTransactionDialog from "@/features/transactions/quick-add-transaction-dialog";
import TransactionHistory from "@/features/transactions/transaction-history";
import PaymentsCard from "@/features/payments/payments-card";
import { getUpcomingPaymentsWithAnalysis } from "@/services/payment.service";
import { getUpcomingSubscriptionRenewals } from "@/services/subscription.service";
import type { PaymentAnalysisInput } from "@/features/payments/payment-analysis";
import { logger } from "@/lib/logger";
import { formatTRY } from "@/lib/money";
import { toFiniteNumber } from "@/lib/number";
import { mapProfileRow, mapTransactionRow, normalizeTransactionAmount } from "@/lib/supabase/mappers";
import { isMissingRpcFunctionError, isMissingTableError } from "@/lib/supabase/errors";
import { createSupabaseServerClient, getCachedUser } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const user = await getCachedUser();

  // AppLayout already redirects unauthenticated users; keep a safe fallback.
  if (!user) {
    return null;
  }

  const supabase = await createSupabaseServerClient();

  // Calculate month range (local computation, no I/O)
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  // Execute database queries in parallel
  const [profileResult, fixedExpensesResult, recentTransactionsResult, summaryResult, expenseTotalsResult, walletsResult, paymentsResult, subscriptionsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, monthly_budget_goal, monthly_fixed_expenses, meal_price, next_income_date, avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("fixed_expenses")
      .select("id, name, amount")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("transactions")
      .select("id, amount, type, category, date, description, wallet_id, wallets(id, name)")
      .eq("user_id", user.id)
      .gte("date", monthStart.toISOString())
      .lt("date", monthEnd.toISOString())
      .order("date", { ascending: false })
      .order("id", { ascending: false })
      .limit(20),
    supabase.rpc("get_monthly_summary", {
      p_start: monthStart.toISOString(),
      p_end: monthEnd.toISOString(),
    }),
    supabase.rpc("get_expense_category_totals", {
      p_start: monthStart.toISOString(),
      p_end: monthEnd.toISOString(),
    }),
    supabase
      .from("wallets")
      .select("id, name, balance, is_default")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true }),
    getUpcomingPaymentsWithAnalysis("dashboard"),
    getUpcomingSubscriptionRenewals(7, "dashboard"),
  ]);

  const { data: profile, error: profileError } = profileResult;
  const { error: fixedExpensesError } = fixedExpensesResult;
  const { data: txRaw, error: txError } = recentTransactionsResult;
  const { data: summaryRows, error: summaryError } = summaryResult;
  const { data: expenseTotalsRows, error: expenseTotalsError } = expenseTotalsResult;
  const { data: walletsRaw, error: walletsError } = walletsResult;
  const payments = paymentsResult ?? [];
  const upcomingSubscriptions = subscriptionsResult ?? [];

  if (profileError) {
    logger.warn("Dashboard.profile select failed", {
      code: profileError.code,
      message: profileError.message,
    });
  }

  if (fixedExpensesError) {
    logger.warn("Dashboard.fixed_expenses select failed", {
      code: fixedExpensesError.code,
      message: fixedExpensesError.message,
    });
  }

  if (txError) {
    logger.warn("Dashboard.transactions select failed", { code: txError.code, message: txError.message });
  }

  if (
    isMissingTableError(profileError) ||
    isMissingTableError(txError) ||
    isMissingTableError(fixedExpensesError) ||
    isMissingTableError(walletsError)
  ) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Supabase veritabanı kurulumu tamamlanmamış görünüyor.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>DB kurulumu gerekli</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">profiles</span> ve/veya{" "}
              <span className="font-medium text-foreground">transactions</span> tablosu
              bulunamadı. Supabase SQL Editor’de{" "}
              <span className="font-medium text-foreground">docs/supabase.sql</span> dosyasını
              çalıştırın.
            </p>
            <Link className="underline underline-offset-4" href="/transactions">
              İşlemler sayfasına git
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const normalizedProfile = mapProfileRow(profile);

  const displayName =
    normalizedProfile?.full_name ?? (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null);

  const monthlyBudgetGoal = normalizedProfile?.monthly_budget_goal ?? null;
  const monthlyFixedExpenses = normalizedProfile?.monthly_fixed_expenses ?? null;
  const mealPrice = normalizedProfile?.meal_price ?? null;
  const nextIncomeDate = normalizedProfile?.next_income_date ?? null;

  // Map wallets data (handle numeric balance) - needed for QuickAddTransactionDialog
  const wallets: Array<{ id: string; name: string; balance: number; is_default: boolean }> =
    walletsRaw && Array.isArray(walletsRaw)
      ? walletsRaw.map((w: { id: string; name: string; balance: unknown; is_default: boolean }) => ({
          id: w.id,
          name: w.name,
          balance: typeof w.balance === "number" ? w.balance : Number(w.balance) || 0,
          is_default: w.is_default,
        }))
      : [];

  // Get default wallet for QuickAddTransactionDialog
  const defaultWallet = wallets.find((w) => w.is_default) || wallets[0] || null;
  const walletOptions = wallets.map((w) => ({
    id: w.id,
    name: w.name,
    is_default: w.is_default,
  }));

  // First run: send the user through the guided setup instead of dropping them
  // on an empty dashboard. Skipping is remembered in a cookie.
  const skippedOnboarding = (await cookies()).get(ONBOARDING_SKIP_COOKIE)?.value === "1";
  const hasBudgetGoal = monthlyBudgetGoal != null && monthlyBudgetGoal > 0;

  if (!hasBudgetGoal && wallets.length === 0 && !skippedOnboarding) {
    redirect("/onboarding");
  }

  const transactions = (txRaw ?? []).map((t) => {
    const mapped = mapTransactionRow(t);
    const wallet = (t as unknown as { wallets?: { id: string; name: string } | null }).wallets;
    return {
      ...mapped,
      wallet_id: t.wallet_id || null,
      wallet_name: wallet?.name || null,
    };
  });

  const summaryFromDb = summaryRows?.[0];

  let incomeTotal = 0;
  let expenseTotal = 0;
  let fixedExpensesPaid = 0;

  if (summaryFromDb && !summaryError) {
    incomeTotal =
      toFiniteNumber((summaryFromDb as unknown as { income_total?: unknown }).income_total) ?? 0;
    expenseTotal =
      toFiniteNumber((summaryFromDb as unknown as { expense_total?: unknown }).expense_total) ?? 0;
    fixedExpensesPaid =
      toFiniteNumber(
        (summaryFromDb as unknown as { fixed_expenses_paid?: unknown }).fixed_expenses_paid,
      ) ?? 0;
  } else {
    if (summaryError) {
      const ctx = { code: summaryError.code, message: summaryError.message };
      if (isMissingRpcFunctionError(summaryError)) {
        logger.warn("Dashboard.get_monthly_summary missing (fallback)", ctx);
      } else {
        logger.error("Dashboard.get_monthly_summary failed (fallback)", ctx);
      }
    }

    // Accurate fallback when RPC is missing/unavailable.
    const { data: allRaw, error: allError } = await supabase
      .from("transactions")
      .select("amount, type, category")
      .eq("user_id", user.id)
      .gte("date", monthStart.toISOString())
      .lt("date", monthEnd.toISOString());

    if (allError) {
      logger.error("Dashboard.summary fallback select failed", {
        code: allError.code,
        message: allError.message,
      });
    } else {
      for (const t of allRaw ?? []) {
        const amount = normalizeTransactionAmount(
          (t as unknown as { amount: unknown }).amount,
        );
        if (t.type === "income") incomeTotal += amount;
        else {
          expenseTotal += amount;
          if (t.category === "Sabitler") fixedExpensesPaid += amount;
        }
      }
    }
  }

  // Calculate unpaid payments total (Reserved Amount)
  const unpaidPayments = payments.filter((p) => !p.is_paid);
  const unpaidPaymentsTotal = unpaidPayments.reduce((sum, p) => sum + p.amount, 0);

  // Calculate Total Balance (Gelir - Gider)
  const totalBalance = incomeTotal - expenseTotal;

  // Calculate Safe-to-Spend Balance (Rezerv Sistemi)
  const safeToSpendBalance = totalBalance - unpaidPaymentsTotal;

  // Adjust totalMoney to account for upcoming payments (they reduce available balance)
  const totalMoney = incomeTotal > 0 ? incomeTotal : monthlyBudgetGoal ?? 0;

  const smart = calculateSmartBalance({
    totalMoney,
    expenseTotal,
    plannedFixedExpenses: monthlyFixedExpenses ?? 0,
    fixedExpensesPaid,
    now,
  });

  // Calculate average daily expense for payment analysis
  const daysElapsed = Math.max(1, now.getUTCDate());
  const averageDailyExpense = daysElapsed > 0 ? expenseTotal / daysElapsed : 0;

  // Prepare payment analysis input
  const paymentAnalysisInput: PaymentAnalysisInput | undefined = unpaidPayments.length > 0
    ? {
        currentBalance: smart.currentBalance,
        totalUnpaidPayments: unpaidPaymentsTotal,
        averageDailyExpense,
        daysRemainingInMonth: smart.remainingDaysInMonth,
        nextIncomeDate: nextIncomeDate ? new Date(nextIncomeDate) : null,
        expectedIncomeAmount: null, // Could be calculated from transaction history
        now,
      }
    : undefined;

  const daily = Math.round(smart.todaySpendableLimit);

  let expenseBreakdownInput: Array<{ category: string; amount: number }> = [];

  if (expenseTotalsRows && !expenseTotalsError) {
    expenseBreakdownInput = expenseTotalsRows.map((r) => ({
      category: r.category,
      amount: toFiniteNumber((r as unknown as { total?: unknown }).total) ?? 0,
    }));
  } else {
    if (expenseTotalsError) {
      const ctx = { code: expenseTotalsError.code, message: expenseTotalsError.message };
      if (isMissingRpcFunctionError(expenseTotalsError)) {
        logger.warn("Dashboard.get_expense_category_totals missing (fallback)", ctx);
      } else {
        logger.error("Dashboard.get_expense_category_totals failed (fallback)", ctx);
      }
    }

    // Fallback: pull category+amount for expenses only (still less data than full tx rows).
    const { data: expensesRaw, error: expensesError } = await supabase
      .from("transactions")
      .select("category, amount")
      .eq("user_id", user.id)
      .eq("type", "expense")
      .gte("date", monthStart.toISOString())
      .lt("date", monthEnd.toISOString());

    if (expensesError) {
      logger.error("Dashboard.expense breakdown fallback select failed", {
        code: expensesError.code,
        message: expensesError.message,
      });
    } else {
      expenseBreakdownInput = (expensesRaw ?? []).map((e) => ({
        category: e.category,
        amount: normalizeTransactionAmount((e as unknown as { amount: unknown }).amount),
      }));
    }
  }


  return (
    <AnimatedContainer className="space-y-6">
      <PageHeader
        title={`Merhaba${displayName ? `, ${displayName}` : ""}`}
        description="Bu ay ne kadar harcayabilirsin?"
        action={
          <QuickAddTransactionDialog
            wallets={walletOptions}
            defaultWalletId={defaultWallet?.id || null}
          />
        }
      />

      {upcomingSubscriptions.length > 0 && (
        <Alert>
          <CalendarClock className="size-4" />
          <AlertTitle>Yaklaşan abonelik ödemeleri</AlertTitle>
          <AlertDescription className="mt-2 space-y-2">
            {upcomingSubscriptions.map((sub) => (
              <div key={sub.id} className="flex items-center justify-between gap-3 text-sm">
                <div className="flex min-w-0 items-center gap-2">
                  {sub.icon_url ? (
                    <Image
                      src={sub.icon_url}
                      alt=""
                      width={20}
                      height={20}
                      className="rounded object-contain"
                      aria-hidden="true"
                      unoptimized
                    />
                  ) : null}
                  <span className="truncate font-medium text-foreground">{sub.name}</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold tabular-nums">{formatTRY(sub.amount)}</div>
                  <div className="text-xs text-muted-foreground">
                    {sub.days_until_renewal === 0
                      ? "bugün"
                      : sub.days_until_renewal === 1
                        ? "yarın"
                        : `${sub.days_until_renewal} gün sonra`}
                  </div>
                </div>
              </div>
            ))}
            <Link
              href="/dashboard/subscriptions"
              className="inline-flex items-center gap-1 pt-1 text-xs font-medium underline underline-offset-4"
            >
              Tüm abonelikler <ChevronRight className="size-3" />
            </Link>
          </AlertDescription>
        </Alert>
      )}

      <HeroCard tone={safeToSpendBalance < 0 ? "expense" : "brand"}>
        <HeroLabel>Harcanabilir bakiye</HeroLabel>
        <HeroValue className="mt-1">{formatTRY(safeToSpendBalance)}</HeroValue>

        <dl className="mt-5 grid gap-x-8 gap-y-3 border-t border-white/25 pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="opacity-80">Bugünlük limit</dt>
            <dd className="font-semibold tabular-nums">{formatTRY(daily)}</dd>
          </div>
          <div>
            <dt className="opacity-80">Kalan gün</dt>
            <dd className="font-semibold tabular-nums">{smart.remainingDaysInMonth}</dd>
          </div>
          <div>
            <dt className="opacity-80">
              {unpaidPaymentsTotal > 0 ? "Rezerve edilen" : "Kalan sabit gider"}
            </dt>
            <dd className="font-semibold tabular-nums">
              {formatTRY(
                unpaidPaymentsTotal > 0 ? unpaidPaymentsTotal : smart.remainingFixedExpenses,
              )}
            </dd>
          </div>
        </dl>
      </HeroCard>

      {safeToSpendBalance < 0 && unpaidPayments.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>Ödemelerini karşılayamıyorsun</AlertTitle>
          <AlertDescription>
            {unpaidPayments
              .slice(0, 2)
              .map((p) => {
                const dueDate = new Date(p.due_date);
                const months = [
                  "Ocak",
                  "Şubat",
                  "Mart",
                  "Nisan",
                  "Mayıs",
                  "Haziran",
                  "Temmuz",
                  "Ağustos",
                  "Eylül",
                  "Ekim",
                  "Kasım",
                  "Aralık",
                ];
                return `${formatTRY(p.amount)} (${dueDate.getDate()} ${months[dueDate.getMonth()]})`;
              })
              .join(", ")}
            {unpaidPayments.length > 2 ? ` ve ${unpaidPayments.length - 2} ödeme daha` : ""} için{" "}
            {formatTRY(Math.abs(safeToSpendBalance))} eksiğin var.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={ArrowDownLeft}
          label="Bu ay gelir"
          value={formatTRY(incomeTotal)}
          tone="income"
          href="/dashboard/stats"
        />
        <StatCard
          icon={ArrowUpRight}
          label="Bu ay gider"
          value={formatTRY(expenseTotal)}
          tone="expense"
          href="/dashboard/reports"
        />
        <StatCard
          icon={Wallet}
          label="Net bakiye"
          value={formatTRY(totalBalance)}
          tone={totalBalance >= 0 ? "default" : "expense"}
          hint={
            monthlyBudgetGoal ? `Aylık hedef ${formatTRY(monthlyBudgetGoal)}` : "Hedef belirlenmemiş"
          }
        />
      </div>

      <WalletsCarousel wallets={wallets} />

      {mealPrice ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Yemekhane endeksi</CardTitle>
          </CardHeader>
          <CardContent>
            <MealIndex balance={safeToSpendBalance} mealPrice={mealPrice} />
          </CardContent>
        </Card>
      ) : null}

      {nextIncomeDate && (
        <IncomeCountdown currentBalance={smart.currentBalance} nextIncomeDate={nextIncomeDate} />
      )}

      {expenseBreakdownInput.length > 0 && <SocialScore expenseBreakdown={expenseBreakdownInput} />}

      <PaymentsCard
        payments={payments}
        analysisInput={paymentAnalysisInput}
        unpaidPaymentsTotal={unpaidPaymentsTotal}
        wallets={wallets}
      />

      <section className="space-y-3">
        <SectionHeader
          title="Son işlemler"
          action={
            <Link
              href="/transactions/list"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              Tümü <ChevronRight className="size-4" />
            </Link>
          }
        />

        <Card>
          <CardContent className="pt-6">
            {transactions.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <TrendingUp className="size-5" />
                </span>
                <div className="space-y-1">
                  <p className="font-medium">Bu ay henüz işlem yok</p>
                  <p className="text-sm text-muted-foreground">
                    İlk gelir veya gideri ekleyerek başla.
                  </p>
                </div>
                <QuickAddTransactionDialog
                  wallets={walletOptions}
                  defaultWalletId={defaultWallet?.id || null}
                />
              </div>
            ) : (
              <TransactionHistory transactions={transactions.slice(0, 5)} wallets={walletOptions} />
            )}
          </CardContent>
        </Card>
      </section>
    </AnimatedContainer>
  );
}
