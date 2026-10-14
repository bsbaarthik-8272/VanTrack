export interface AnalyticsSummaryResponse {
  totalIncome: number;
  totalExpense: number;
  savings: number;
  transactionCount: number;
}

export interface DailyTrendResponse {
  date: string;
  income: number;
  expense: number;
  savings: number;
  transactionCount: number;
}

export interface MonthlyTrendResponse {
  dailyTrends: DailyTrendResponse[];
  totalIncome: number;
  totalExpense: number;
  totalSavings: number;
}
