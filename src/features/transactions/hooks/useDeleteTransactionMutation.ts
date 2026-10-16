import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ANALYTICS_QUERY_KEYS } from '../../analytics/hooks/queryKeys';
import { transactionsApi } from '../api';
import { TRANSACTION_QUERY_KEY } from './useTransactionQuery';

export const useDeleteTransactionMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (transactionId: number) => transactionsApi.deleteTransaction(transactionId),

    onSuccess: async (_, transactionId) => {
      await queryClient.invalidateQueries({
        queryKey: [...TRANSACTION_QUERY_KEY, transactionId],
      });

      await queryClient.invalidateQueries({
        queryKey: ['transactions'],
      });

      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });

      await queryClient.invalidateQueries({
        queryKey: ANALYTICS_QUERY_KEYS.all,
      });
    },
  });
};
