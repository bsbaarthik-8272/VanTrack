import { useQuery } from '@tanstack/react-query';

import { transactionsApi } from '../api';
import type { TransactionResponse } from '../types';

export const TRANSACTIONS_QUERY_KEY = ['transactions'] as const;

export const useTransactionsQuery = () => {
  return useQuery<TransactionResponse[], Error>({
    queryKey: TRANSACTIONS_QUERY_KEY,
    queryFn: transactionsApi.getTransactions,
  });
};
