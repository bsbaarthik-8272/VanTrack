import { useQuery } from '@tanstack/react-query';

import { transactionsApi } from '../api';
import type { TransactionResponse } from '../types';

export const TRANSACTION_QUERY_KEY = ['transactions', 'detail'] as const;

export const useTransactionQuery = (transactionId: number) => {
  return useQuery<TransactionResponse, Error>({
    queryKey: [...TRANSACTION_QUERY_KEY, transactionId],
    queryFn: () => transactionsApi.getTransactionById(transactionId),
  });
};
