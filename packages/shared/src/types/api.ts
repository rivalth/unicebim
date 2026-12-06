import type {
  FixedExpense,
  MonthlySummaryTotals,
  Payment,
  PaymentWithAnalysis,
  Profile,
  Report,
  Subscription,
  Transaction,
  UpcomingSubscriptionRenewal,
  Wallet,
} from "./domain";

export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export type FieldErrors = Record<string, string[] | undefined>;

export type ApiErrorBody = {
  message: string;
  code: ApiErrorCode;
  requestId: string;
  issues?: FieldErrors;
};

/* ---------- Response payloads (one per endpoint) ---------- */

export type MeResponse = {
  user: { id: string; email: string | null };
  profile: Profile | null;
  walletCount: number;
  /** True until the account has a budget goal or at least one wallet. */
  needsOnboarding: boolean;
};

export type TransactionsListResponse = {
  month: string;
  summary: MonthlySummaryTotals;
  transactions: Transaction[];
  nextCursor: string | null;
};

export type TransactionResponse = { transaction: Transaction };

export type WalletsListResponse = { wallets: Wallet[] };
export type WalletResponse = { wallet: Wallet };

export type SubscriptionsListResponse = {
  subscriptions: Subscription[];
  upcomingRenewals: UpcomingSubscriptionRenewal[];
  monthlyTotal: number;
};
export type SubscriptionResponse = { subscription: Subscription };

export type PaymentsListResponse = {
  data: PaymentWithAnalysis[];
  meta: { requestId: string; count: number };
};
export type PaymentResponse = { payment: Payment };

export type FixedExpensesListResponse = {
  fixedExpenses: FixedExpense[];
  total: number;
};
export type FixedExpenseResponse = { fixedExpense: FixedExpense };

export type ProfileResponse = { profile: Profile };

export type DashboardResponse = {
  month: string;
  summary: MonthlySummaryTotals;
  profile: Profile | null;
  wallets: Wallet[];
  totalBalance: number;
  fixedExpensesTotal: number;
  subscriptionsMonthlyTotal: number;
  unpaidPaymentsTotal: number;
  upcomingPayments: PaymentWithAnalysis[];
  upcomingRenewals: UpcomingSubscriptionRenewal[];
  recentTransactions: Transaction[];
  categoryBreakdown: Array<{ category: string; total: number; count: number }>;
};

export type ReportResponse = { report: Report };

export type DeletedResponse = { deleted: true; id: string };

export type HealthResponse = {
  ok: boolean;
  service: string;
  timestamp: string;
  uptime: { seconds: number; milliseconds: number; formatted: string };
  build: { version: string | null; commitSha: string | null; environment: string | null };
  runtime: { nodeVersion: string; platform: string; arch: string };
};
