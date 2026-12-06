import type {
  CreateFixedExpenseInput,
  CreatePaymentInput,
  CreateSubscriptionInput,
  CreateTransactionInput,
  CreateWalletInput,
  DashboardResponse,
  DeletedResponse,
  FixedExpenseResponse,
  FixedExpensesListResponse,
  GenerateReportInput,
  HealthResponse,
  MeResponse,
  PaymentResponse,
  PaymentsListResponse,
  ProfileResponse,
  ReportResponse,
  SubscriptionResponse,
  SubscriptionsListResponse,
  TransactionResponse,
  TransactionsListResponse,
  TransferBetweenWalletsInput,
  UpdateFixedExpenseBodyInput,
  UpdateMonthlyBudgetGoalInput,
  UpdatePaymentBodyInput,
  UpdateProfileInput,
  UpdateSubscriptionBodyInput,
  UpdateTransactionBodyInput,
  UpdateWalletBodyInput,
  WalletResponse,
  WalletsListResponse,
} from "@unicebim/shared";

import { HttpClient, type ApiClientOptions } from "./http";

export type TransactionsListParams = {
  month?: string;
  category?: string;
  type?: "income" | "expense";
  limit?: number;
  cursor?: string | null;
};

/**
 * Typed client for every endpoint the mobile app consumes.
 *
 * Endpoint list mirrors `apps/web/src/app/api/**` one to one — when a route is
 * added there, add the matching method here so mobile stays in sync.
 */
export class UnicebimApiClient {
  readonly http: HttpClient;

  constructor(options: ApiClientOptions) {
    this.http = new HttpClient(options);
  }

  /* ---------------- health & session ---------------- */

  health(): Promise<HealthResponse> {
    return this.http.get<HealthResponse>("/api/health", { anonymous: true });
  }

  me(): Promise<MeResponse> {
    return this.http.get<MeResponse>("/api/me");
  }

  /**
   * Permanently deletes the signed-in account and every record attached to it.
   * Required by both app stores for apps that allow account creation.
   */
  deleteAccount(): Promise<DeletedResponse> {
    return this.http.delete<DeletedResponse>("/api/me");
  }

  /* ---------------- dashboard ---------------- */

  getDashboard(month?: string): Promise<DashboardResponse> {
    return this.http.get<DashboardResponse>("/api/dashboard", { query: { month } });
  }

  /* ---------------- transactions ---------------- */

  listTransactions(params: TransactionsListParams = {}): Promise<TransactionsListResponse> {
    return this.http.get<TransactionsListResponse>("/api/transactions", {
      query: {
        month: params.month,
        category: params.category,
        type: params.type,
        limit: params.limit,
        cursor: params.cursor ?? undefined,
      },
    });
  }

  createTransaction(input: CreateTransactionInput): Promise<TransactionResponse> {
    return this.http.post<TransactionResponse>("/api/transactions", input);
  }

  updateTransaction(
    id: string,
    input: UpdateTransactionBodyInput,
  ): Promise<TransactionResponse> {
    return this.http.patch<TransactionResponse>(`/api/transactions/${id}`, input);
  }

  deleteTransaction(id: string): Promise<DeletedResponse> {
    return this.http.delete<DeletedResponse>(`/api/transactions/${id}`);
  }

  /* ---------------- wallets ---------------- */

  listWallets(): Promise<WalletsListResponse> {
    return this.http.get<WalletsListResponse>("/api/wallets");
  }

  createWallet(input: CreateWalletInput): Promise<WalletResponse> {
    return this.http.post<WalletResponse>("/api/wallets", input);
  }

  updateWallet(id: string, input: UpdateWalletBodyInput): Promise<WalletResponse> {
    return this.http.patch<WalletResponse>(`/api/wallets/${id}`, input);
  }

  deleteWallet(id: string): Promise<DeletedResponse> {
    return this.http.delete<DeletedResponse>(`/api/wallets/${id}`);
  }

  transferBetweenWallets(input: TransferBetweenWalletsInput): Promise<WalletsListResponse> {
    return this.http.post<WalletsListResponse>("/api/wallets/transfer", input);
  }

  /* ---------------- subscriptions ---------------- */

  listSubscriptions(): Promise<SubscriptionsListResponse> {
    return this.http.get<SubscriptionsListResponse>("/api/subscriptions");
  }

  createSubscription(input: CreateSubscriptionInput): Promise<SubscriptionResponse> {
    return this.http.post<SubscriptionResponse>("/api/subscriptions", input);
  }

  updateSubscription(
    id: string,
    input: UpdateSubscriptionBodyInput,
  ): Promise<SubscriptionResponse> {
    return this.http.patch<SubscriptionResponse>(`/api/subscriptions/${id}`, input);
  }

  deleteSubscription(id: string): Promise<DeletedResponse> {
    return this.http.delete<DeletedResponse>(`/api/subscriptions/${id}`);
  }

  /* ---------------- payments ---------------- */

  listPayments(): Promise<PaymentsListResponse> {
    return this.http.get<PaymentsListResponse>("/api/payments");
  }

  createPayment(input: CreatePaymentInput): Promise<PaymentResponse> {
    return this.http.post<PaymentResponse>("/api/payments", input);
  }

  updatePayment(id: string, input: UpdatePaymentBodyInput): Promise<PaymentResponse> {
    return this.http.patch<PaymentResponse>(`/api/payments/${id}`, input);
  }

  markPaymentPaid(id: string, isPaid: boolean): Promise<PaymentResponse> {
    return this.http.patch<PaymentResponse>(`/api/payments/${id}`, { is_paid: isPaid });
  }

  deletePayment(id: string): Promise<DeletedResponse> {
    return this.http.delete<DeletedResponse>(`/api/payments/${id}`);
  }

  /* ---------------- fixed expenses ---------------- */

  listFixedExpenses(): Promise<FixedExpensesListResponse> {
    return this.http.get<FixedExpensesListResponse>("/api/fixed-expenses");
  }

  createFixedExpense(input: CreateFixedExpenseInput): Promise<FixedExpenseResponse> {
    return this.http.post<FixedExpenseResponse>("/api/fixed-expenses", input);
  }

  updateFixedExpense(
    id: string,
    input: UpdateFixedExpenseBodyInput,
  ): Promise<FixedExpenseResponse> {
    return this.http.patch<FixedExpenseResponse>(`/api/fixed-expenses/${id}`, input);
  }

  deleteFixedExpense(id: string): Promise<DeletedResponse> {
    return this.http.delete<DeletedResponse>(`/api/fixed-expenses/${id}`);
  }

  /* ---------------- profile ---------------- */

  getProfile(): Promise<ProfileResponse> {
    return this.http.get<ProfileResponse>("/api/profile");
  }

  updateBudgetSettings(input: UpdateMonthlyBudgetGoalInput): Promise<ProfileResponse> {
    return this.http.patch<ProfileResponse>("/api/profile", input);
  }

  updateProfile(input: UpdateProfileInput): Promise<ProfileResponse> {
    return this.http.patch<ProfileResponse>("/api/profile/details", input);
  }

  /* ---------------- reports ---------------- */

  generateReport(input: GenerateReportInput): Promise<ReportResponse> {
    return this.http.post<ReportResponse>("/api/reports", input);
  }
}

export function createApiClient(options: ApiClientOptions): UnicebimApiClient {
  return new UnicebimApiClient(options);
}
