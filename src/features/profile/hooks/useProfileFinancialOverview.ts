import { useDashboardQuery } from '../../dashboard/hooks';
import { getFinancialOverviewData } from '../utils';
import { useProfile } from './useProfile';

/**
 * Coordinates existing profile and dashboard queries without issuing duplicate
 * requests. Individual query states stay available so a financial failure does
 * not hide valid profile data in the screen.
 */
export const useProfileFinancialOverview = () => {
  const profileQuery = useProfile();
  const dashboardQuery = useDashboardQuery();

  return {
    ...getFinancialOverviewData(profileQuery.data, dashboardQuery.data),
    profileQuery,
    dashboardQuery,
  };
};
