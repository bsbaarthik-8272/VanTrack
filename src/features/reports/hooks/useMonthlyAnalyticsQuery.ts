import { useQuery } from '@tanstack/react-query';

import { getMonthlyAnalytics } from '../api';

export const MONTHLY_ANALYTICS_QUERY_KEY = ['reports', 'analytics', 'monthly'] as const;

export const useMonthlyAnalyticsQuery = () => {
  return useQuery({
    queryKey: MONTHLY_ANALYTICS_QUERY_KEY,
    queryFn: getMonthlyAnalytics,
  });
};
