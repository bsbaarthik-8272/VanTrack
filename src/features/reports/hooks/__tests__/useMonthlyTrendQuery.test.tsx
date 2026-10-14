import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { getMonthlyAnalytics } from '../../api';
import type { AnalyticsSummaryResponse } from '../../types';
import { MONTHLY_ANALYTICS_QUERY_KEY, useMonthlyAnalyticsQuery } from '../useMonthlyAnalyticsQuery';

jest.mock('../../api', () => ({
  getMonthlyAnalytics: jest.fn(),
  getMonthlyTrend: jest.fn(),
}));

const mockedGetMonthlyAnalytics = jest.mocked(getMonthlyAnalytics);

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

const createWrapper = (queryClient: QueryClient) => {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const mockAnalytics = {
  transactionCount: 12,
  totalIncome: 50000,
  totalExpense: 20000,
  savings: 30000,
} satisfies AnalyticsSummaryResponse;

describe('useMonthlyAnalyticsQuery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches monthly analytics successfully', async () => {
    mockedGetMonthlyAnalytics.mockResolvedValue(mockAnalytics);

    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useMonthlyAnalyticsQuery(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockedGetMonthlyAnalytics).toHaveBeenCalledTimes(1);
    expect(result.current.data).toEqual(mockAnalytics);
  });

  it('uses the monthly analytics query key', async () => {
    mockedGetMonthlyAnalytics.mockResolvedValue(mockAnalytics);

    const queryClient = createQueryClient();

    await renderHook(() => useMonthlyAnalyticsQuery(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(queryClient.getQueryData(MONTHLY_ANALYTICS_QUERY_KEY)).toEqual(mockAnalytics);
    });
  });

  it('exposes the loading state while analytics are fetched', async () => {
    mockedGetMonthlyAnalytics.mockReturnValue(
      new Promise<AnalyticsSummaryResponse>(() => undefined),
    );

    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useMonthlyAnalyticsQuery(), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isLoading).toBe(true);
  });

  it('exposes API errors when analytics fetching fails', async () => {
    const error = new Error('Failed to fetch monthly analytics');

    mockedGetMonthlyAnalytics.mockRejectedValue(error);

    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useMonthlyAnalyticsQuery(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBe(error);
  });
});
