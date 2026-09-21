import { useQuery } from '@tanstack/react-query';

import { getDashboard } from '../api';

const DASHBOARD_QUERY_KEY = ['dashboard'];

export const useDashboardQuery = () => {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: getDashboard,
  });
};
