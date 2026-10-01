import { render } from '@testing-library/react-native';

import type { TransactionResponse } from '../../types';
import { TransactionInformationSection } from '../TransactionInformationSection';

const createTransaction = (overrides: Partial<TransactionResponse> = {}): TransactionResponse => ({
  id: 1,
  amount: 2500,
  merchant: 'Amazon',
  category: 'Shopping',
  transactionType: 'EXPENSE',
  source: 'EMAIL',
  transactionDate: '2026-09-24T10:30:00',
  ...overrides,
});

describe('TransactionInformationSection', () => {
  it('renders the merchant', async () => {
    const { getByText } = await render(
      <TransactionInformationSection transaction={createTransaction()} />,
    );

    expect(getByText('Merchant')).toBeTruthy();
    expect(getByText('Amazon')).toBeTruthy();
  });

  it('renders the category', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          category: 'Food',
        })}
      />,
    );

    expect(getByText('Category')).toBeTruthy();
    expect(getByText('Food')).toBeTruthy();
  });

  it('renders Expense for an expense transaction', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          transactionType: 'EXPENSE',
        })}
      />,
    );

    expect(getByText('Transaction Type')).toBeTruthy();
    expect(getByText('Expense')).toBeTruthy();
  });

  it('renders Income for an income transaction', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          transactionType: 'INCOME',
        })}
      />,
    );

    expect(getByText('Transaction Type')).toBeTruthy();
    expect(getByText('Income')).toBeTruthy();
  });

  it('handles transaction type case-insensitively', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          transactionType: 'income',
        })}
      />,
    );

    expect(getByText('Income')).toBeTruthy();
  });

  it('renders the transaction source', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          source: 'EMAIL',
        })}
      />,
    );

    expect(getByText('Source')).toBeTruthy();
    expect(getByText('EMAIL')).toBeTruthy();
  });

  it('renders the transaction date', async () => {
    const { getByText } = await render(
      <TransactionInformationSection transaction={createTransaction()} />,
    );

    expect(getByText('Transaction Date')).toBeTruthy();

    // Verify that a formatted date value is rendered.
    expect(getByText(/2026|24|10:30|10:30 AM/i)).toBeTruthy();
  });

  it('renders different transaction data correctly', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          merchant: 'Swiggy',
          category: 'Food',
          transactionType: 'INCOME',
          source: 'EMAIL',
        })}
      />,
    );

    expect(getByText('Swiggy')).toBeTruthy();
    expect(getByText('Food')).toBeTruthy();
    expect(getByText('Income')).toBeTruthy();
    expect(getByText('EMAIL')).toBeTruthy();
  });

  it('renders SMS as the transaction source', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          source: 'SMS',
        })}
      />,
    );

    expect(getByText('Source')).toBeTruthy();
    expect(getByText('SMS')).toBeTruthy();
  });

  it('renders MANUAL as the transaction source', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          source: 'MANUAL',
        })}
      />,
    );

    expect(getByText('Source')).toBeTruthy();
    expect(getByText('MANUAL')).toBeTruthy();
  });
});
