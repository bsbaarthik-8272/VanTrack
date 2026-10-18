import type { CategoryDefinition } from '../types';

/**
 * The temporary, frontend-owned category taxonomy approved for FE-021.
 *
 * The backend currently stores a category only as a transaction string and
 * exposes no category resource. Keep the mapping explicit so the Expense and
 * Income filters never infer type from a category's display name.
 */
export const CATEGORY_TAXONOMY: readonly CategoryDefinition[] = [
  {
    id: 'FOOD',
    name: 'Food',
    transactionType: 'EXPENSE',
    icon: 'food',
    iconBackground: '#DBEAFE',
  },
  {
    id: 'TRAVEL',
    name: 'Travel',
    transactionType: 'EXPENSE',
    icon: 'travel',
    iconBackground: '#DCFCE7',
    aliases: ['TRANSPORT'],
  },
  {
    id: 'SHOPPING',
    name: 'Shopping',
    transactionType: 'EXPENSE',
    icon: 'shopping',
    iconBackground: '#FEF3C7',
  },
  {
    id: 'BILLS',
    name: 'Bills',
    transactionType: 'EXPENSE',
    icon: 'bills',
    iconBackground: '#EDE9FE',
  },
  {
    id: 'GROCERIES',
    name: 'Groceries',
    transactionType: 'EXPENSE',
    icon: 'groceries',
    iconBackground: '#E0F2FE',
    aliases: ['GROCERY'],
  },
  {
    id: 'EDUCATION',
    name: 'Education',
    transactionType: 'EXPENSE',
    iconBackground: '#FDE2E4',
  },
  {
    id: 'HEALTH',
    name: 'Health',
    transactionType: 'EXPENSE',
    icon: 'health',
    iconBackground: '#FEE2E2',
  },
  {
    id: 'ENTERTAINMENT',
    name: 'Entertainment',
    transactionType: 'EXPENSE',
    icon: 'entertainment',
    iconBackground: '#EDE9FE',
  },
  {
    id: 'FUEL',
    name: 'Fuel',
    transactionType: 'EXPENSE',
    icon: 'utility',
    iconBackground: '#FEF3C7',
  },
  {
    id: 'GIFTS',
    name: 'Gifts',
    transactionType: 'EXPENSE',
    iconBackground: '#FAE8FF',
  },
  {
    id: 'EMI',
    name: 'EMI',
    transactionType: 'EXPENSE',
    iconBackground: '#E2E8F0',
  },
  {
    id: 'RECHARGE',
    name: 'Recharge',
    transactionType: 'EXPENSE',
    iconBackground: '#FEF9C3',
  },
  {
    id: 'OTHER',
    name: 'Others',
    transactionType: 'EXPENSE',
    iconBackground: '#F1F5F9',
    aliases: ['OTHERS'],
  },
  {
    id: 'SALARY',
    name: 'Salary',
    transactionType: 'INCOME',
    icon: 'salary',
    iconBackground: '#DCFCE7',
    aliases: ['INCOME'],
  },
  {
    id: 'INVESTMENTS',
    name: 'Investments',
    transactionType: 'INCOME',
    iconBackground: '#CFFAFE',
    aliases: ['INVESTMENT'],
  },
];
