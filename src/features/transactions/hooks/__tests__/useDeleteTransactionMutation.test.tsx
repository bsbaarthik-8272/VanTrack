import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import React from 'react';

import { transactionsApi } from '../../api';
import { useDeleteTransactionMutation } from '../useDeleteTransactionMutation';
import { TRANSACTION_QUERY_KEY } from '../useTransactionQuery';

jest.mock('../../api', () => ({
  transactionsApi: {
    deleteTransaction: jest.fn(),
  },
}));

const mockedDeleteTransaction = transactionsApi.deleteTransaction as jest.MockedFunction<
  typeof transactionsApi.deleteTransaction
>;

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

describe('useDeleteTransactionMutation', () => {
  it('invalidates transaction, dashboard, and analytics queries after success', async () => {
    mockedDeleteTransaction.mockResolvedValue(undefined);
    const queryClient = createQueryClient();
    const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');
    const transactionId = 101;

    const { result, unmount } = await renderHook(() => useDeleteTransactionMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(transactionId);
    });

    expect(mockedDeleteTransaction).toHaveBeenCalledWith(transactionId);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: [...TRANSACTION_QUERY_KEY, transactionId],
    });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['transactions'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['dashboard'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['analytics'] });

    unmount();
    queryClient.clear();
  });
});
