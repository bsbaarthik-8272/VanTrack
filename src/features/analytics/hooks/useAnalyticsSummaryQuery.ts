import { useQuery } from '@tanstack/react-query';

import { getAnalyticsSummary } from '../api';
import type { AnalyticsPeriod } from '../types';
import { ANALYTICS_QUERY_KEYS } from './queryKeys';

export const useAnalyticsSummaryQuery = (period: AnalyticsPeriod) => {
  return useQuery({
    queryKey: ANALYTICS_QUERY_KEYS.summary(period),
    queryFn: () => getAnalyticsSummary(period),
  });
};
