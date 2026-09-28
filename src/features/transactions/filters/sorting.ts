export type TransactionSortOption = {
  label: string;
  sortBy: string;
  sortDirection: 'ASC' | 'DESC';
};

export const TRANSACTION_SORT_OPTIONS: ReadonlyArray<TransactionSortOption> = [
  {
    label: 'Newest',
    sortBy: 'transactionDate',
    sortDirection: 'DESC',
  },
  {
    label: 'Oldest',
    sortBy: 'transactionDate',
    sortDirection: 'ASC',
  },
  {
    label: 'Highest Amount',
    sortBy: 'amount',
    sortDirection: 'DESC',
  },
  {
    label: 'Lowest Amount',
    sortBy: 'amount',
    sortDirection: 'ASC',
  },
];
