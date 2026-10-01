import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { transactionsApi } from '../../api';
import type { TransactionResponse } from '../../types';
import { TRANSACTION_QUERY_KEY, useTransactionQuery } from '../useTransactionQuery';

jest.mock('../../api', () => ({
  transactionsApi: {
    getTransactionById: jest.fn(),
  },
}));

const mockedGetTransactionById = transactionsApi.getTransactionById as jest.MockedFunction<
  typeof transactionsApi.getTransactionById
>;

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

const mockTransaction: TransactionResponse = {
  id: 101,
  amount: 450,
  merchant: 'Swiggy',
  category: 'Food',
  transactionType: 'EXPENSE',
  source: 'EMAIL',
  transactionDate: '2026-09-28T19:30:00',
};

describe('useTransactionQuery', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches a transaction using the provided transaction ID', async () => {
    mockedGetTransactionById.mockResolvedValue(mockTransaction);

    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useTransactionQuery(101), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockedGetTransactionById).toHaveBeenCalledTimes(1);
    expect(mockedGetTransactionById).toHaveBeenCalledWith(101);
    expect(result.current.data).toEqual(mockTransaction);
  });

  it('uses the transaction detail query key with the transaction ID', async () => {
    mockedGetTransactionById.mockResolvedValue(mockTransaction);

    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useTransactionQuery(101), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(queryClient.getQueryData([...TRANSACTION_QUERY_KEY, 101])).toEqual(mockTransaction);
  });

  it('exposes the loading state while the transaction is being fetched', async () => {
    mockedGetTransactionById.mockReturnValue(new Promise<TransactionResponse>(() => undefined));

    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useTransactionQuery(101), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isLoading).toBe(true);
  });

  it('exposes the error when fetching the transaction fails', async () => {
    const error = new Error('Failed to fetch transaction');

    mockedGetTransactionById.mockRejectedValue(error);

    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useTransactionQuery(101), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBe(error);
    expect(mockedGetTransactionById).toHaveBeenCalledWith(101);
  });
});
