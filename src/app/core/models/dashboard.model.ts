export interface DashboardSummary {
  total_income: number;
  total_expense: number;
  balance: number;
  savings_percentage: number;
}

export interface TopCategory {
  category: string;
  total: number;
}

export interface BudgetUtilization {
  category: string | null;
  budget_amount: number;
  actual_amount: number;
  remaining_amount: number;
  usage_percentage: number;
}

export interface PaymentSummaryItem {
  payment_mode: string;
  total: number;
}

export interface DashboardData {
  period: { month: number; year: number };
  summary: DashboardSummary;
  top_categories: TopCategory[];
  recent_transactions: any[];
  budget_utilization: BudgetUtilization[];
  highest_spending_category: TopCategory | null;
  payment_summary: PaymentSummaryItem[];
  financial_health: string;
}

export interface TrendPoint {
  day: number;
  income: number;
  expense: number;
}

export interface BudgetVsActualPoint {
  category: string | null;
  budget: number;
  actual: number;
}

export interface DashboardStatistics {
  income_vs_expense_trend: TrendPoint[];
  expense_by_category: TopCategory[];
  budget_vs_actual: BudgetVsActualPoint[];
  payment_mode_distribution: PaymentSummaryItem[];
}
