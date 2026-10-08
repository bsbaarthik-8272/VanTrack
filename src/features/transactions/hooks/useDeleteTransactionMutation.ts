import { useMutation, useQueryClient } from '@tanstack/react-query';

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
    },
  });
};
