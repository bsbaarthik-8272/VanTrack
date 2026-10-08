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

    expect(getByText('Date')).toBeTruthy();
    expect(getByText('24 Sept 2026')).toBeTruthy();
    expect(getByText('Time')).toBeTruthy();
    expect(getByText('10:30 AM')).toBeTruthy();
  });

  it('renders different transaction data correctly', async () => {
    const { getByText } = await render(
      <TransactionInformationSection
        transaction={createTransaction({
          merchant: 'Swiggy',
          category: 'Food',
          source: 'EMAIL',
        })}
      />,
    );

    expect(getByText('Swiggy')).toBeTruthy();
    expect(getByText('Food')).toBeTruthy();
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
