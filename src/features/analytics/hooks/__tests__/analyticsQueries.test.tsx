import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { getAnalyticsSummary, getCategoryAnalytics, getMonthlyTrend } from '../../api';
import { ANALYTICS_QUERY_KEYS } from '../queryKeys';
import { useAnalyticsSummaryQuery } from '../useAnalyticsSummaryQuery';
import { useCategoryAnalyticsQuery } from '../useCategoryAnalyticsQuery';
import { useMonthlyTrendQuery } from '../useMonthlyTrendQuery';

jest.mock('../../api', () => ({
  getAnalyticsSummary: jest.fn(),
  getCategoryAnalytics: jest.fn(),
  getMonthlyTrend: jest.fn(),
}));

const mockedGetAnalyticsSummary = jest.mocked(getAnalyticsSummary);
const mockedGetCategoryAnalytics = jest.mocked(getCategoryAnalytics);
const mockedGetMonthlyTrend = jest.mocked(getMonthlyTrend);

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

const createWrapper = (queryClient: QueryClient) => {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('analytics query hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('caches each summary period independently and refetches its selected period', async () => {
    const daily = { totalIncome: 100, totalExpense: 40, savings: 60, transactionCount: 2 };
    const weekly = { totalIncome: 700, totalExpense: 280, savings: 420, transactionCount: 14 };
    mockedGetAnalyticsSummary.mockImplementation(async (period) =>
      period === 'daily' ? daily : weekly,
    );
    const queryClient = createQueryClient();

    const dailyHook = await renderHook(() => useAnalyticsSummaryQuery('daily'), {
      wrapper: createWrapper(queryClient),
    });
    const weeklyHook = await renderHook(() => useAnalyticsSummaryQuery('weekly'), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(dailyHook.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(weeklyHook.result.current.isSuccess).toBe(true));

    expect(queryClient.getQueryData(ANALYTICS_QUERY_KEYS.summary('daily'))).toEqual(daily);
    expect(queryClient.getQueryData(ANALYTICS_QUERY_KEYS.summary('weekly'))).toEqual(weekly);

    await dailyHook.result.current.refetch();

    expect(mockedGetAnalyticsSummary).toHaveBeenCalledWith('daily');
  });

  it('exposes category analytics with the feature-scoped cache key', async () => {
    const categories = {
      categories: [{ category: 'Food', totalExpense: 100, percentage: 50 }],
      highestSpendingCategory: 'Food',
      highestExpense: 100,
    };
    mockedGetCategoryAnalytics.mockResolvedValue(categories);
    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useCategoryAnalyticsQuery(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.getQueryData(ANALYTICS_QUERY_KEYS.categories)).toEqual(categories);
  });

  it('exposes current-month trend data and API errors', async () => {
    const error = new Error('Network error');
    mockedGetMonthlyTrend.mockRejectedValue(error);
    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useMonthlyTrendQuery(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBe(error);
  });
});
