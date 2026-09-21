import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { AppErrorState, AppLoader, AppScreen } from '../../../shared/components';
import { TAB_ROUTES } from '../../../shared/constants/routes';
import { handleAppError } from '../../../shared/errors/errorHandler';
import { useTheme } from '../../../shared/theme';
import type { BottomTabParamList } from '../../../shared/types/navigation';
import { useProfile } from '../../profile';
import {
  DashboardHeader,
  HighestSpendingCategory,
  MonthlyOverview,
  RecentTransactions,
} from '../components';
import { useDashboardComparisonQuery, useDashboardQuery } from '../hooks';

export const DashboardScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<BottomTabNavigationProp<BottomTabParamList>>();

  const {
    data: dashboard,
    isLoading: isDashboardLoading,
    isError: isDashboardError,
    error: dashboardError,
    isRefetching: isDashboardRefetching,
    refetch: refetchDashboard,
  } = useDashboardQuery();

  const { data: profile } = useProfile();

  const { data: comparison } = useDashboardComparisonQuery();

  const styles = StyleSheet.create({
    content: {
      gap: theme.spacing.md,
    },
  });

  if (isDashboardLoading) {
    return <AppLoader fullScreen message="Loading dashboard..." />;
  }

  if (isDashboardError) {
    const handledError = handleAppError(dashboardError);

    return (
      <AppScreen>
        <AppErrorState
          error={handledError.userFacing}
          onRetry={() => {
            void refetchDashboard();
          }}
        />
      </AppScreen>
    );
  }

  if (!dashboard) {
    return <AppLoader fullScreen message="Loading dashboard..." />;
  }

  return (
    <AppScreen
      scrollable
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            testID="dashboard-refresh-control"
            refreshing={isDashboardRefetching}
            onRefresh={() => {
              void refetchDashboard();
            }}
            accessibilityLabel="Refresh dashboard"
          />
        ),
      }}
    >
      <DashboardHeader name="Sai" />

      <View style={styles.content}>
        <MonthlyOverview
          dashboard={dashboard}
          comparison={comparison}
          currency={profile?.currency}
        />

        <HighestSpendingCategory dashboard={dashboard} currency={profile?.currency} />

        <RecentTransactions
          transactions={dashboard.recentTransactions}
          currency={profile?.currency}
          onViewAll={() => navigation.navigate(TAB_ROUTES.TRANSACTIONS)}
        />
      </View>
    </AppScreen>
  );
};
