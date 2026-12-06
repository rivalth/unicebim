import type { TransactionType } from "../schemas/transactions";

export type Transaction = {
  id: string;
  user_id?: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // ISO timestamp (UTC)
  description: string | null;
  wallet_id: string | null;
};

export type MonthlySummaryTotals = {
  incomeTotal: number;
  expenseTotal: number;
  netTotal: number;
};

export type Wallet = {
  id: string;
  name: string;
  balance: number;
  is_default: boolean;
  created_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  currency: string;
  billing_cycle: "monthly" | "yearly";
  next_renewal_date: string; // YYYY-MM-DD
  icon_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type UpcomingSubscriptionRenewal = {
  id: string;
  name: string;
  amount: number;
  currency: string;
  billing_cycle: "monthly" | "yearly";
  next_renewal_date: string; // YYYY-MM-DD
  icon_url: string | null;
  days_until_renewal: number;
};

export type Payment = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  due_date: string; // YYYY-MM-DD
  is_paid: boolean;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PaymentWithAnalysis = Payment & {
  days_until_due: number;
  total_unpaid_amount: number;
};

export type FixedExpense = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  monthly_budget_goal: number | null;
  monthly_fixed_expenses: number | null;
  meal_price: number | null;
  next_income_date: string | null;
  avatar_url?: string | null;
};

export type ReportPeriod = {
  start: string;
  end: string;
};

export type ReportStatistics = {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  transactionCount: number;
  averageTransactionAmount: number;
  largestIncome: number;
  largestExpense: number;
  categoryTotals: Array<{ category: string; total: number; count: number }>;
};

export type Report = {
  generatedAt: string;
  period: ReportPeriod;
  profile?: Profile;
  transactions?: Array<{
    id: string;
    date: string;
    type: TransactionType;
    category: string;
    amount: number;
  }>;
  wallets?: Wallet[];
  fixedExpenses?: Array<{ id: string; name: string; amount: number; created_at: string }>;
  statistics?: ReportStatistics;
  dailyBreakdown?: Array<{
    date: string;
    income: number;
    expense: number;
    net: number;
    transactionCount: number;
  }>;
  monthlyTrends?: Array<{ month: string; income: number; expense: number; net: number }>;
};
