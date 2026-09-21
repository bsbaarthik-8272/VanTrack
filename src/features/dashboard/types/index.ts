/**
 * Dashboard API response.
 *
 * GET /api/v1/dashboard
 */
export interface DashboardResponse {
  monthlyIncome: number;
  monthlyExpense: number;
  monthlySavings: number;
  transactionCount: number;
  highestSpendingCategory: string;
  highestCategoryExpense: number;
  recentTransactions: TransactionResponse[];
}

/**
 * Transaction returned by the Dashboard API.
 */
export interface TransactionResponse {
  id: number;
  amount: number;
  merchant: string;
  category: string;
  transactionType: string;
  source: string;
  transactionDate: string;
}

/**
 * Monthly comparison API response.
 *
 * GET /api/v1/dashboard/comparison
 */
export interface MonthlyComparisonResponse {
  currentMonthIncome: number;
  previousMonthIncome: number;
  incomeChangePercentage: number;

  currentMonthExpense: number;
  previousMonthExpense: number;
  expenseChangePercentage: number;

  currentMonthSavings: number;
  previousMonthSavings: number;
  savingsChangePercentage: number;

  currentMonthTransactionCount: number;
  previousMonthTransactionCount: number;
}
