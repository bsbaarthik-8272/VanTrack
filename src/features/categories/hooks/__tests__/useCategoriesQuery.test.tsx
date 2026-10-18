import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { transactionsApi } from '../../../transactions/api';
import { TRANSACTIONS_QUERY_KEY } from '../../../transactions/hooks';
import { useCategoriesQuery } from '../useCategoriesQuery';

jest.mock('../../../transactions/api', () => ({
  transactionsApi: { getTransactions: jest.fn() },
}));

const mockedGetTransactions = jest.mocked(transactionsApi.getTransactions);

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return { queryClient, wrapper };
};

describe('useCategoriesQuery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('derives categories from the shared transaction query cache', async () => {
    mockedGetTransactions.mockResolvedValue([
      {
        id: 1,
        amount: 100,
        merchant: 'Test',
        category: 'FOOD',
        transactionType: 'EXPENSE',
        source: 'MANUAL',
        transactionDate: '2026-10-01T12:00:00',
      },
    ]);
    const { queryClient, wrapper } = createWrapper();
    const { result } = await renderHook(() => useCategoriesQuery(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'FOOD', transactionCount: 1 })]),
    );
    expect(queryClient.getQueryData(TRANSACTIONS_QUERY_KEY)).toHaveLength(1);
  });
});
