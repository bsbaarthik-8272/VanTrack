import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AppEmptyState, AppErrorState, AppLoader, AppText } from '../../../shared/components';
import { handleAppError } from '../../../shared/errors';
import { useTheme } from '../../../shared/theme';
import { TransactionsHeader } from '../../transactions/components/TransactionsHeader';
import {
  AnalyticsPeriodSelector,
  AnalyticsSummaryCards,
  CategorySpendingCard,
  IncomeExpenseTrendCard,
  WeeklyActivityCard,
} from '../components';
import {
  useAnalyticsSummaryQuery,
  useCategoryAnalyticsQuery,
  useMonthlyTrendQuery,
} from '../hooks';
import type { AnalyticsPeriod } from '../types';

export const AnalyticsScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [period, setPeriod] = useState<AnalyticsPeriod>('monthly');
  const summaryQuery = useAnalyticsSummaryQuery(period);
  const categoryQuery = useCategoryAnalyticsQuery();
  const trendQuery = useMonthlyTrendQuery();

  const isRefreshing =
    summaryQuery.isRefetching || categoryQuery.isRefetching || trendQuery.isRefetching;
  const refetchAll = async () => {
    await Promise.all([summaryQuery.refetch(), categoryQuery.refetch(), trendQuery.refetch()]);
  };

  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: '#F7F8FC',
    },
    content: {
      gap: 20,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.xl,
    },
    sectionTitle: { color: theme.colors.text.heading },
    sectionError: { minHeight: 160 },
  });

  if (summaryQuery.isLoading && !summaryQuery.data) {
    return <AppLoader fullScreen message="Loading analytics..." />;
  }

  if (summaryQuery.isError) {
    return (
      <View style={styles.screen}>
        <AppErrorState error={handleAppError(summaryQuery.error).userFacing} onRetry={refetchAll} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refetchAll}
            accessibilityLabel="Refresh analytics"
          />
        }
      >
        <TransactionsHeader
          title="Analytics"
          subtitle="Track your financial health"
          onBackPress={() => navigation.goBack()}
          headerAccessibilityLabel="Analytics"
          backAccessibilityLabel="Go back from analytics"
        />
        <AnalyticsPeriodSelector value={period} onChange={setPeriod} />
        <AppText variant="heading3" style={styles.sectionTitle}>
          Overview
        </AppText>
        {summaryQuery.data?.transactionCount === 0 ? (
          <AppEmptyState
            title="No transactions for this period"
            description="Add an income or expense transaction to see your analytics."
          />
        ) : summaryQuery.data ? (
          <AnalyticsSummaryCards summary={summaryQuery.data} />
        ) : null}

        {trendQuery.isLoading ? <AppLoader message="Loading monthly trend..." /> : null}
        {trendQuery.isError ? (
          <AppErrorState
            style={styles.sectionError}
            title="Unable to load monthly trend"
            error={handleAppError(trendQuery.error).userFacing}
            onRetry={trendQuery.refetch}
          />
        ) : trendQuery.data ? (
          <IncomeExpenseTrendCard trend={trendQuery.data} />
        ) : null}

        {categoryQuery.isLoading ? <AppLoader message="Loading category spending..." /> : null}
        {categoryQuery.isError ? (
          <AppErrorState
            style={styles.sectionError}
            title="Unable to load category spending"
            error={handleAppError(categoryQuery.error).userFacing}
            onRetry={categoryQuery.refetch}
          />
        ) : categoryQuery.data ? (
          <CategorySpendingCard analytics={categoryQuery.data} />
        ) : null}

        {trendQuery.data ? <WeeklyActivityCard dailyTrends={trendQuery.data.dailyTrends} /> : null}
      </ScrollView>
    </View>
  );
};
