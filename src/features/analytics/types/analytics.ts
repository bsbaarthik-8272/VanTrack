/**
 * Supported backend summary periods.
 *
 * These values map directly to the only verified analytics summary endpoints.
 * A yearly period is intentionally excluded because the backend has no yearly
 * analytics endpoint.
 */
export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly';

/** GET /api/v1/analytics/{daily|weekly|monthly}. */
export interface AnalyticsSummaryResponse {
  totalIncome: number;
  totalExpense: number;
  savings: number;
  transactionCount: number;
}

/** A single category returned by GET /api/v1/analytics/categories. */
export interface CategoryExpenseResponse {
  category: string;
  totalExpense: number;
  percentage: number;
}

/** GET /api/v1/analytics/categories. */
export interface CategoryAnalyticsResponse {
  categories: CategoryExpenseResponse[];
  highestSpendingCategory: string;
  highestExpense: number;
}

/** A calendar-day point returned by the monthly trend endpoint. */
export interface DailyTrendResponse {
  date: string;
  income: number;
  expense: number;
  savings: number;
  transactionCount: number;
}

/** GET /api/v1/analytics/monthly-trend. */
export interface MonthlyTrendResponse {
  dailyTrends: DailyTrendResponse[];
  totalIncome: number;
  totalExpense: number;
  totalSavings: number;
}
