import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type {
  CreateFixedExpenseInput,
  CreatePaymentInput,
  CreateSubscriptionInput,
  CreateTransactionInput,
  CreateWalletInput,
  GenerateReportInput,
  TransferBetweenWalletsInput,
  UpdateFixedExpenseBodyInput,
  UpdateMonthlyBudgetGoalInput,
  UpdatePaymentBodyInput,
  UpdateProfileInput,
  UpdateSubscriptionBodyInput,
  UpdateTransactionBodyInput,
  UpdateWalletBodyInput,
} from "@unicebim/shared";
import type { TransactionsListParams } from "@unicebim/api-client";

import { api } from "@/lib/api";

export const queryKeys = {
  me: ["me"] as const,
  dashboard: (month?: string) => ["dashboard", month ?? "current"] as const,
  transactions: (params: TransactionsListParams) => ["transactions", params] as const,
  wallets: ["wallets"] as const,
  subscriptions: ["subscriptions"] as const,
  payments: ["payments"] as const,
  fixedExpenses: ["fixed-expenses"] as const,
  profile: ["profile"] as const,
};

/**
 * Anything that can change balances also changes the dashboard totals, so
 * money-moving mutations refresh this whole set.
 */
function invalidateMoneyViews(client: QueryClient) {
  return Promise.all([
    client.invalidateQueries({ queryKey: ["dashboard"] }),
    client.invalidateQueries({ queryKey: ["transactions"] }),
    client.invalidateQueries({ queryKey: queryKeys.wallets }),
  ]);
}

/* ------------------------------- session ------------------------------ */

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => api.me(),
  });
}

/** Deletes the account and clears every cached query for the old session. */
export function useDeleteAccount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.deleteAccount(),
    onSuccess: () => {
      client.clear();
    },
  });
}

/* ------------------------------ dashboard ----------------------------- */

export function useDashboard(month?: string) {
  return useQuery({
    queryKey: queryKeys.dashboard(month),
    queryFn: () => api.getDashboard(month),
  });
}

/* ----------------------------- transactions --------------------------- */

export function useTransactions(params: Omit<TransactionsListParams, "cursor">) {
  return useInfiniteQuery({
    queryKey: queryKeys.transactions(params),
    queryFn: ({ pageParam }) => api.listTransactions({ ...params, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}

export function useCreateTransaction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTransactionInput) => api.createTransaction(input),
    onSuccess: () => invalidateMoneyViews(client),
  });
}

export function useUpdateTransaction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTransactionBodyInput }) =>
      api.updateTransaction(id, input),
    onSuccess: () => invalidateMoneyViews(client),
  });
}

export function useDeleteTransaction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteTransaction(id),
    onSuccess: () => invalidateMoneyViews(client),
  });
}

/* -------------------------------- wallets ----------------------------- */

export function useWallets() {
  return useQuery({
    queryKey: queryKeys.wallets,
    queryFn: () => api.listWallets(),
  });
}

export function useCreateWallet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWalletInput) => api.createWallet(input),
    onSuccess: () => invalidateMoneyViews(client),
  });
}

export function useUpdateWallet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateWalletBodyInput }) =>
      api.updateWallet(id, input),
    onSuccess: () => invalidateMoneyViews(client),
  });
}

export function useDeleteWallet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteWallet(id),
    onSuccess: () => invalidateMoneyViews(client),
  });
}

export function useTransferBetweenWallets() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: TransferBetweenWalletsInput) => api.transferBetweenWallets(input),
    onSuccess: () => invalidateMoneyViews(client),
  });
}

/* ----------------------------- subscriptions -------------------------- */

export function useSubscriptions() {
  return useQuery({
    queryKey: queryKeys.subscriptions,
    queryFn: () => api.listSubscriptions(),
  });
}

export function useCreateSubscription() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSubscriptionInput) => api.createSubscription(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.subscriptions });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateSubscription() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateSubscriptionBodyInput }) =>
      api.updateSubscription(id, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.subscriptions });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteSubscription() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteSubscription(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.subscriptions });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

/* -------------------------------- payments ---------------------------- */

export function usePayments() {
  return useQuery({
    queryKey: queryKeys.payments,
    queryFn: () => api.listPayments(),
  });
}

export function useCreatePayment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePaymentInput) => api.createPayment(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.payments });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdatePayment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePaymentBodyInput }) =>
      api.updatePayment(id, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.payments });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeletePayment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deletePayment(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.payments });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

/* ----------------------------- fixed expenses ------------------------- */

export function useFixedExpenses() {
  return useQuery({
    queryKey: queryKeys.fixedExpenses,
    queryFn: () => api.listFixedExpenses(),
  });
}

export function useCreateFixedExpense() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateFixedExpenseInput) => api.createFixedExpense(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.fixedExpenses });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateFixedExpense() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateFixedExpenseBodyInput }) =>
      api.updateFixedExpense(id, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.fixedExpenses });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteFixedExpense() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteFixedExpense(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.fixedExpenses });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

/* -------------------------------- profile ----------------------------- */

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: () => api.getProfile(),
  });
}

export function useUpdateBudgetSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateMonthlyBudgetGoalInput) => api.updateBudgetSettings(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.profile });
      void client.invalidateQueries({ queryKey: queryKeys.me });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => api.updateProfile(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.profile });
      void client.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

/* -------------------------------- reports ----------------------------- */

export function useGenerateReport() {
  return useMutation({
    mutationFn: (input: GenerateReportInput) => api.generateReport(input),
  });
}
