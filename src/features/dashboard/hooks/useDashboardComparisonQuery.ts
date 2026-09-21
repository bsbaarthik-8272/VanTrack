import { useQuery } from '@tanstack/react-query';

import { getDashboardComparison } from '../api';

const DASHBOARD_COMPARISON_QUERY_KEY = ['dashboard', 'comparison'];

export const useDashboardComparisonQuery = () => {
  return useQuery({
    queryKey: DASHBOARD_COMPARISON_QUERY_KEY,
    queryFn: getDashboardComparison,
  });
};
