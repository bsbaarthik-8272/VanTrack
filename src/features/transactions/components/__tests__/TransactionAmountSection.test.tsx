import { render } from '@testing-library/react-native';

import type { TransactionResponse } from '../../types';
import { TransactionAmountSection } from '../TransactionAmountSection';

const createTransaction = (overrides: Partial<TransactionResponse> = {}): TransactionResponse => ({
  id: 1,
  merchant: 'Amazon',
  category: 'Shopping',
  amount: 2500,
  transactionType: 'EXPENSE',
  source: 'EMAIL',
  transactionDate: '2026-09-28T10:30:00',
  ...overrides,
});

describe('TransactionAmountSection', () => {
  it('renders an expense amount with a negative prefix', async () => {
    const transaction = createTransaction({
      amount: 2500,
      transactionType: 'EXPENSE',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('- ₹2,500')).toBeTruthy();
  });

  it('renders an income amount with a positive prefix', async () => {
    const transaction = createTransaction({
      amount: 50000,
      transactionType: 'INCOME',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('+ ₹50,000')).toBeTruthy();
  });

  it('renders the Expense label for expense transactions', async () => {
    const transaction = createTransaction({
      amount: 1200,
      transactionType: 'EXPENSE',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('Expense')).toBeTruthy();
  });

  it('renders the Income label for income transactions', async () => {
    const transaction = createTransaction({
      amount: 35000,
      transactionType: 'INCOME',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('Income')).toBeTruthy();
  });

  it('formats large expense amounts using Indian number formatting', async () => {
    const transaction = createTransaction({
      amount: 1250000,
      transactionType: 'EXPENSE',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('- ₹12,50,000')).toBeTruthy();
  });

  it('formats large income amounts using Indian number formatting', async () => {
    const transaction = createTransaction({
      amount: 2500000,
      transactionType: 'INCOME',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('+ ₹25,00,000')).toBeTruthy();
  });

  it('uses the absolute value when an expense amount is negative', async () => {
    const transaction = createTransaction({
      amount: -1500,
      transactionType: 'EXPENSE',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('- ₹1,500')).toBeTruthy();
  });

  it('uses the absolute value when an income amount is negative', async () => {
    const transaction = createTransaction({
      amount: -7500,
      transactionType: 'INCOME',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('+ ₹7,500')).toBeTruthy();
  });

  it('treats transaction types case-insensitively', async () => {
    const transaction = createTransaction({
      amount: 1000,
      transactionType: 'income',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('+ ₹1,000')).toBeTruthy();
    expect(getByText('Income')).toBeTruthy();
  });

  it('falls back to expense for an unknown transaction type', async () => {
    const transaction = createTransaction({
      amount: 900,
      transactionType: 'UNKNOWN',
    });

    const { getByText } = await render(<TransactionAmountSection transaction={transaction} />);

    expect(getByText('- ₹900')).toBeTruthy();
    expect(getByText('Expense')).toBeTruthy();
  });
});
