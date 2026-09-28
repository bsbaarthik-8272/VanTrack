const getStartOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const getTransactionDateLabel = (
  transactionDate: string,
  now: Date = new Date(),
): string => {
  const transactionDateValue = new Date(transactionDate);

  const transactionDay = getStartOfDay(transactionDateValue);
  const currentDay = getStartOfDay(now);

  const differenceInMilliseconds = currentDay.getTime() - transactionDay.getTime();

  const differenceInDays = Math.floor(differenceInMilliseconds / (1000 * 60 * 60 * 24));

  if (differenceInDays === 0) {
    return 'Today';
  }

  if (differenceInDays === 1) {
    return 'Yesterday';
  }

  if (differenceInDays > 1) {
    return `${differenceInDays} days ago`;
  }

  return transactionDateValue.toLocaleDateString();
};
