import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ANALYTICS_QUERY_KEYS } from '../../analytics/hooks/queryKeys';
import { transactionsApi } from '../api';
import type { UpdateTransactionRequest } from '../types';
import { TRANSACTION_QUERY_KEY } from './useTransactionQuery';

type UpdateTransactionVariables = {
  transactionId: number;
  request: UpdateTransactionRequest;
};

export const useUpdateTransactionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ transactionId, request }: UpdateTransactionVariables) =>
      transactionsApi.updateTransaction(transactionId, request),

    onSuccess: async (updatedTransaction, { transactionId }) => {
      queryClient.setQueryData([...TRANSACTION_QUERY_KEY, transactionId], updatedTransaction);

      // Invalidate the specific transaction detail
      await queryClient.invalidateQueries({
        queryKey: [...TRANSACTION_QUERY_KEY, transactionId],
      });

      // Invalidate transaction list/search queries
      await queryClient.invalidateQueries({
        queryKey: ['transactions'],
      });

      // Transaction changes affect dashboard totals/recent transactions
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });

      await queryClient.invalidateQueries({
        queryKey: ANALYTICS_QUERY_KEYS.all,
      });
    },
  });
};
