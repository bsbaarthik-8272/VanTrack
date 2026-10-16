import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import React from 'react';

import { transactionsApi } from '../../api';
import type { TransactionResponse, UpdateTransactionRequest } from '../../types';
import { TRANSACTION_QUERY_KEY } from '../useTransactionQuery';
import { useUpdateTransactionMutation } from '../useUpdateTransactionMutation';

jest.mock('../../api', () => ({
  transactionsApi: {
    updateTransaction: jest.fn(),
  },
}));

const mockedUpdateTransaction = transactionsApi.updateTransaction as jest.MockedFunction<
  typeof transactionsApi.updateTransaction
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

const updatedTransaction: TransactionResponse = {
  id: 101,
  amount: 1500,
  merchant: 'Amazon Updated',
  category: 'Shopping',
  transactionType: 'EXPENSE',
  source: 'MANUAL',
  transactionDate: '2026-09-26T00:00:00',
};

describe('useUpdateTransactionMutation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('invalidates the edited transaction, transaction lists, dashboard, and analytics after success', async () => {
    mockedUpdateTransaction.mockResolvedValue(updatedTransaction);

    const queryClient = createQueryClient();
    const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');
    const transactionId = 101;
    const request: UpdateTransactionRequest = {
      amount: 1500,
      merchant: 'Amazon Updated',
      category: 'Shopping',
      transactionType: 'EXPENSE',
      transactionDate: '2026-09-26T00:00:00',
    };

    const { result, unmount } = await renderHook(() => useUpdateTransactionMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ transactionId, request });
    });

    expect(mockedUpdateTransaction).toHaveBeenCalledWith(transactionId, request);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: [...TRANSACTION_QUERY_KEY, transactionId],
    });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['transactions'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['dashboard'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['analytics'] });

    unmount();
    queryClient.clear();
  });

  it('writes the updated transaction into the detail cache immediately', async () => {
    mockedUpdateTransaction.mockResolvedValue(updatedTransaction);

    const queryClient = createQueryClient();
    const transactionId = updatedTransaction.id;
    queryClient.setQueryData([...TRANSACTION_QUERY_KEY, transactionId], {
      ...updatedTransaction,
      transactionDate: '2026-09-25T00:00:00',
    });

    const { result, unmount } = await renderHook(() => useUpdateTransactionMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        transactionId,
        request: {
          amount: updatedTransaction.amount,
          merchant: updatedTransaction.merchant,
          category: updatedTransaction.category,
          transactionType: 'EXPENSE',
          transactionDate: updatedTransaction.transactionDate,
        },
      });
    });

    expect(queryClient.getQueryData([...TRANSACTION_QUERY_KEY, transactionId])).toEqual(
      updatedTransaction,
    );

    unmount();
    queryClient.clear();
  });
});
