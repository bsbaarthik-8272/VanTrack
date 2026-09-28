const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const parseTransactionDate = (value: string): Date => {
  return new Date(value);
};

export type TransactionDateSection = 'Today' | 'Yesterday' | 'Earlier';

export const getTransactionDateSection = (
  transactionDate: string,
  now = new Date(),
): TransactionDateSection => {
  const transactionDay = startOfDay(parseTransactionDate(transactionDate));
  const today = startOfDay(now);

  const differenceInDays = Math.floor(
    (today.getTime() - transactionDay.getTime()) / MILLISECONDS_PER_DAY,
  );

  if (differenceInDays === 0) {
    return 'Today';
  }

  if (differenceInDays === 1) {
    return 'Yesterday';
  }

  return 'Earlier';
};

export const getTransactionRelativeDate = (transactionDate: string, now = new Date()): string => {
  const transactionDay = startOfDay(parseTransactionDate(transactionDate));
  const today = startOfDay(now);

  const differenceInDays = Math.floor(
    (today.getTime() - transactionDay.getTime()) / MILLISECONDS_PER_DAY,
  );

  if (differenceInDays <= 0) {
    return 'Today';
  }

  if (differenceInDays === 1) {
    return 'Yesterday';
  }

  return `${differenceInDays} days ago`;
};

export const getTransactionTime = (transactionDate: string): string => {
  const date = parseTransactionDate(transactionDate);

  return date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const getTransactionRelativeDateTime = (
  transactionDate: string,
  now = new Date(),
): string => {
  const relativeDate = getTransactionRelativeDate(transactionDate, now);
  const time = getTransactionTime(transactionDate);

  return `${relativeDate} • ${time}`;
};
