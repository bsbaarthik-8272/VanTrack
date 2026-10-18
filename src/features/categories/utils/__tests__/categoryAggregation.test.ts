import type { TransactionResponse } from '../../../transactions/types';
import {
  filterCategorySummaries,
  getCategorySummaries,
  getFrequentlyUsedCategories,
} from '../categoryAggregation';

const transaction = (overrides: Partial<TransactionResponse>): TransactionResponse => ({
  id: 1,
  amount: 100,
  merchant: 'Test merchant',
  category: 'FOOD',
  transactionType: 'EXPENSE',
  source: 'MANUAL',
  transactionDate: '2026-10-01T12:00:00',
  ...overrides,
});

describe('category aggregation', () => {
  it('keeps the approved taxonomy even when a category has no transactions', () => {
    const categories = getCategorySummaries([]);

    expect(categories).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'FOOD',
          name: 'Food',
          transactionType: 'EXPENSE',
          transactionCount: 0,
          amount: 0,
        }),
        expect.objectContaining({ id: 'SALARY', transactionType: 'INCOME' }),
      ]),
    );
  });

  it('uses aliases and derives all-time count, amount, and latest date from transactions', () => {
    const categories = getCategorySummaries([
      transaction({
        id: 1,
        category: 'FOOD',
        amount: -120,
        transactionDate: '2026-10-01T12:00:00',
      }),
      transaction({ id: 2, category: 'food', amount: 80, transactionDate: '2026-10-02T12:00:00' }),
      transaction({ id: 3, category: 'TRANSPORT', amount: 50 }),
    ]);

    expect(categories.find((category) => category.id === 'FOOD')).toMatchObject({
      transactionCount: 2,
      amount: 200,
      latestTransactionDate: '2026-10-02T12:00:00',
    });
    expect(categories.find((category) => category.id === 'TRAVEL')).toMatchObject({
      transactionCount: 1,
      amount: 50,
    });
  });

  it('preserves unknown transaction categories with their real transaction type', () => {
    const categories = getCategorySummaries([
      transaction({ category: 'Bonus', transactionType: 'INCOME' }),
    ]);

    expect(categories.find((category) => category.id === 'BONUS')).toMatchObject({
      name: 'Bonus',
      transactionType: 'INCOME',
      transactionCount: 1,
    });
  });

  it('filters by explicit taxonomy or transaction type', () => {
    const categories = getCategorySummaries([
      transaction({ category: 'Salary', transactionType: 'INCOME' }),
    ]);

    expect(filterCategorySummaries(categories, 'EXPENSE')).toEqual(
      expect.not.arrayContaining([expect.objectContaining({ id: 'SALARY' })]),
    );
    expect(filterCategorySummaries(categories, 'INCOME')).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'SALARY' })]),
    );
  });

  it('ranks frequent categories by count, then latest use, then name', () => {
    const categories = getCategorySummaries([
      transaction({ id: 1, category: 'Food', transactionDate: '2026-10-01T12:00:00' }),
      transaction({ id: 2, category: 'Food', transactionDate: '2026-10-02T12:00:00' }),
      transaction({ id: 3, category: 'Travel', transactionDate: '2026-10-03T12:00:00' }),
      transaction({ id: 4, category: 'Travel', transactionDate: '2026-10-04T12:00:00' }),
      transaction({ id: 5, category: 'Bills', transactionDate: '2026-10-05T12:00:00' }),
    ]);

    expect(getFrequentlyUsedCategories(categories).map((category) => category.id)).toEqual([
      'TRAVEL',
      'FOOD',
      'BILLS',
    ]);
  });
});
