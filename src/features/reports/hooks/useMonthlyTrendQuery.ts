import { useQuery } from '@tanstack/react-query';

import { getMonthlyTrend } from '../api';

export const MONTHLY_TREND_QUERY_KEY = ['reports', 'analytics', 'monthly-trend'] as const;

export const useMonthlyTrendQuery = () => {
  return useQuery({
    queryKey: MONTHLY_TREND_QUERY_KEY,
    queryFn: getMonthlyTrend,
  });
};
