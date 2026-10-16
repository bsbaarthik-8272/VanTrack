import { useQuery } from '@tanstack/react-query';

import { getMonthlyTrend } from '../api';
import { ANALYTICS_QUERY_KEYS } from './queryKeys';

export const useMonthlyTrendQuery = () => {
  return useQuery({
    queryKey: ANALYTICS_QUERY_KEYS.monthlyTrend,
    queryFn: getMonthlyTrend,
  });
};
