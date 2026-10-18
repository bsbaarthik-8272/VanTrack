import { useQuery } from '@tanstack/react-query';

import { transactionsApi } from '../../transactions/api';
import { TRANSACTIONS_QUERY_KEY } from '../../transactions/hooks';
import { getCategorySummaries } from '../utils';

/**
 * Categories are derived from the verified transaction endpoint until a
 * backend category resource is available. Sharing the transaction query key
 * keeps category metrics fresh after existing transaction mutations.
 */
export const useCategoriesQuery = () =>
  useQuery({
    queryKey: TRANSACTIONS_QUERY_KEY,
    queryFn: transactionsApi.getTransactions,
    select: getCategorySummaries,
  });
