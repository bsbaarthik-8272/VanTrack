export type TransactionCategory = {
  label: string;
  value: string;
};

export const TRANSACTION_CATEGORY_OPTIONS: ReadonlyArray<TransactionCategory> = [
  {
    label: 'All Categories',
    value: '',
  },
  {
    label: 'Food',
    value: 'FOOD',
  },
  {
    label: 'Travel',
    value: 'TRAVEL',
  },
  {
    label: 'Shopping',
    value: 'SHOPPING',
  },
  {
    label: 'Bills',
    value: 'BILLS',
  },
  {
    label: 'Fuel',
    value: 'FUEL',
  },
  {
    label: 'Entertainment',
    value: 'ENTERTAINMENT',
  },
  {
    label: 'Health',
    value: 'HEALTH',
  },
  {
    label: 'Education',
    value: 'EDUCATION',
  },
  {
    label: 'Income',
    value: 'INCOME',
  },
  {
    label: 'Others',
    value: 'OTHER',
  },
];
