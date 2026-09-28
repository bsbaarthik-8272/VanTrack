import type { TransactionDateRange } from '../components/TransactionFilters';

export type TransactionDateRangeParams = {
  startDate?: string;
  endDate?: string;
};

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const getTransactionDateRange = (
  range: TransactionDateRange,
): TransactionDateRangeParams => {
  const now = new Date();

  if (range === 'TODAY') {
    const today = formatDate(now);

    return {
      startDate: today,
      endDate: today,
    };
  }

  return {
    startDate: formatDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    endDate: formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
};
