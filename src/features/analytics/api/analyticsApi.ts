import { apiClient } from '../../../shared/api';
import type {
  AnalyticsPeriod,
  AnalyticsSummaryResponse,
  CategoryAnalyticsResponse,
  MonthlyTrendResponse,
} from '../types';

const ANALYTICS_BASE_PATH = '/api/v1/analytics';

/** Fetches a summary for one of the three backend-supported periods. */
export const getAnalyticsSummary = async (
  period: AnalyticsPeriod,
): Promise<AnalyticsSummaryResponse> => {
  const response = await apiClient.get<AnalyticsSummaryResponse>(
    `${ANALYTICS_BASE_PATH}/${period}`,
  );

  return response.data;
};

/** Fetches category expenditure and the backend-calculated highest category. */
export const getCategoryAnalytics = async (): Promise<CategoryAnalyticsResponse> => {
  const response = await apiClient.get<CategoryAnalyticsResponse>(
    `${ANALYTICS_BASE_PATH}/categories`,
  );

  return response.data;
};

/** Fetches daily trend points for the current month. */
export const getMonthlyTrend = async (): Promise<MonthlyTrendResponse> => {
  const response = await apiClient.get<MonthlyTrendResponse>(
    `${ANALYTICS_BASE_PATH}/monthly-trend`,
  );

  return response.data;
};
