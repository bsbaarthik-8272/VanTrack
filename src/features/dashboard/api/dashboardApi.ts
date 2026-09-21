import { apiClient } from '../../../shared/api';
import type { DashboardResponse, MonthlyComparisonResponse } from '../types';

const DASHBOARD_BASE_PATH = '/api/v1/dashboard';

export const getDashboard = async (): Promise<DashboardResponse> => {
  const response = await apiClient.get<DashboardResponse>(DASHBOARD_BASE_PATH);

  return response.data;
};

export const getDashboardComparison = async (): Promise<MonthlyComparisonResponse> => {
  const response = await apiClient.get<MonthlyComparisonResponse>(
    `${DASHBOARD_BASE_PATH}/comparison`,
  );

  return response.data;
};
