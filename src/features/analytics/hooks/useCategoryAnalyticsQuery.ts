import { useQuery } from '@tanstack/react-query';

import { getCategoryAnalytics } from '../api';
import { ANALYTICS_QUERY_KEYS } from './queryKeys';

export const useCategoryAnalyticsQuery = () => {
  return useQuery({
    queryKey: ANALYTICS_QUERY_KEYS.categories,
    queryFn: getCategoryAnalytics,
  });
};
