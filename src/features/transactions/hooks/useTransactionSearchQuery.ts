import { useInfiniteQuery } from '@tanstack/react-query';

import { transactionsApi } from '../api';
import type { PaginatedTransactionResponse, TransactionSearchParams } from '../types';

export const TRANSACTION_SEARCH_QUERY_KEY = ['transactions', 'search'] as const;

export const useTransactionSearchQuery = (params: Omit<TransactionSearchParams, 'page'> = {}) => {
  return useInfiniteQuery({
    queryKey: [...TRANSACTION_SEARCH_QUERY_KEY, params],

    initialPageParam: 0,

    queryFn: ({ pageParam }) =>
      transactionsApi.searchTransactions({
        ...params,
        page: pageParam,
      }),

    getNextPageParam: (lastPage: PaginatedTransactionResponse) => {
      if (lastPage.last) {
        return undefined;
      }

      return lastPage.currentPage + 1;
    },
  });
};
