import { apiClient } from '../../../shared/api';
import type { AnalyticsSummaryResponse, MonthlyTrendResponse } from '../types';

const ANALYTICS_BASE_PATH = '/api/v1/analytics';

export const getMonthlyAnalytics = async (): Promise<AnalyticsSummaryResponse> => {
  const response = await apiClient.get<AnalyticsSummaryResponse>(`${ANALYTICS_BASE_PATH}/monthly`);

  return response.data;
};

export const getMonthlyTrend = async (): Promise<MonthlyTrendResponse> => {
  const response = await apiClient.get<MonthlyTrendResponse>(
    `${ANALYTICS_BASE_PATH}/monthly-trend`,
  );

  return response.data;
};
