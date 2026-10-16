import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { AnalyticsScreen } from '../AnalyticsScreen';

const mockSummaryQuery = jest.fn();
const mockCategoryQuery = jest.fn();
const mockTrendQuery = jest.fn();
const mockRefetch = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ canGoBack: () => false, goBack: jest.fn() }),
}));

jest.mock('../../hooks', () => ({
  useAnalyticsSummaryQuery: (period: string) => mockSummaryQuery(period),
  useCategoryAnalyticsQuery: () => mockCategoryQuery(),
  useMonthlyTrendQuery: () => mockTrendQuery(),
}));

jest.mock('../../components', () => {
  const { Button, Text, View } = require('react-native');

  return {
    AnalyticsPeriodSelector: ({
      value,
      onChange,
    }: {
      value: string;
      onChange: (value: string) => void;
    }) => (
      <View>
        <Text testID="selected-period">{value}</Text>
        <Button title="Select daily" onPress={() => onChange('daily')} />
      </View>
    ),
    AnalyticsSummaryCards: () => <Text testID="analytics-summary">Summary</Text>,
    CategorySpendingCard: () => <Text testID="analytics-categories">Categories</Text>,
    IncomeExpenseTrendCard: () => <Text testID="analytics-trend">Trend</Text>,
    WeeklyActivityCard: () => <Text testID="analytics-weekly-activity">Weekly activity</Text>,
  };
});

jest.mock('../../../../shared/components', () => {
  const { Button, Text, View } = require('react-native');

  return {
    AppScreen: ({ children }: { children: React.ReactNode }) => <View>{children}</View>,
    AppHeader: ({ title }: { title: string }) => <Text>{title}</Text>,
    AppLoader: ({ message }: { message?: string }) => (
      <Text testID="analytics-loader">{message}</Text>
    ),
    AppText: ({ children }: { children: React.ReactNode }) => <Text>{children}</Text>,
    AppEmptyState: ({ title }: { title: string }) => <Text>{title}</Text>,
    AppErrorState: ({ title, onRetry }: { title?: string; onRetry?: () => void }) => (
      <View>
        <Text>{title ?? 'Something went wrong'}</Text>
        {onRetry ? <Button title="Retry" onPress={onRetry} /> : null}
      </View>
    ),
  };
});

jest.mock('../../../transactions/components/TransactionsHeader', () => ({
  TransactionsHeader: ({ title }: { title: string }) => {
    const { Text } = require('react-native');
    return <Text>{title}</Text>;
  },
}));

const successQuery = {
  data: { totalIncome: 100, totalExpense: 40, savings: 60, transactionCount: 2 },
  isLoading: false,
  isError: false,
  isRefetching: false,
  refetch: mockRefetch,
};

describe('AnalyticsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSummaryQuery.mockReturnValue(successQuery);
    mockCategoryQuery.mockReturnValue({
      ...successQuery,
      data: { categories: [], highestSpendingCategory: '', highestExpense: 0 },
    });
    mockTrendQuery.mockReturnValue({
      ...successQuery,
      data: { dailyTrends: [], totalIncome: 100, totalExpense: 40, totalSavings: 60 },
    });
  });

  it('loads the monthly summary by default and switches endpoint period from the selector', async () => {
    const { getByRole, getByTestId } = await render(<AnalyticsScreen />);

    expect(mockSummaryQuery).toHaveBeenCalledWith('monthly');
    expect(getByTestId('selected-period').props.children).toBe('monthly');

    await fireEvent.press(getByRole('button', { name: 'Select daily' }));

    expect(mockSummaryQuery).toHaveBeenLastCalledWith('daily');
    expect(getByTestId('selected-period').props.children).toBe('daily');
  });

  it('shows a full-screen loading state before the summary is available', async () => {
    mockSummaryQuery.mockReturnValue({ ...successQuery, data: undefined, isLoading: true });

    const { getByTestId } = await render(<AnalyticsScreen />);

    expect(getByTestId('analytics-loader').props.children).toBe('Loading analytics...');
  });

  it('retries the failed summary request', async () => {
    mockSummaryQuery.mockReturnValue({
      ...successQuery,
      isError: true,
      error: new Error('Network error'),
    });

    const { getByRole } = await render(<AnalyticsScreen />);

    await fireEvent.press(getByRole('button', { name: 'Retry' }));

    expect(mockRefetch).toHaveBeenCalled();
  });
});
