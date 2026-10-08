import { fireEvent, render } from '@testing-library/react-native';

import type { TransactionResponse } from '../../types';
import { RecentTransactions } from '../RecentTransactions';

const createTransaction = (overrides: Partial<TransactionResponse> = {}): TransactionResponse => ({
  id: 1,
  amount: 450,
  merchant: 'Swiggy',
  category: 'Food',
  transactionType: 'EXPENSE',
  source: 'EMAIL',
  transactionDate: '2026-09-19T18:30:00',
  ...overrides,
});

describe('RecentTransactions', () => {
  it('renders the Recent Transactions title', async () => {
    const { getByText } = await render(
      <RecentTransactions transactions={[createTransaction()]} currency="INR" />,
    );

    expect(getByText('Recent Transactions')).toBeTruthy();
  });

  it('renders transaction merchant, category, and amount', async () => {
    const { getByText } = await render(
      <RecentTransactions transactions={[createTransaction()]} currency="INR" />,
    );

    expect(getByText('Swiggy')).toBeTruthy();
    expect(getByText(/Food/)).toBeTruthy();
    expect(getByText('- ₹450')).toBeTruthy();
    expect(getByText('Expense')).toBeTruthy();
  });

  it('formats uppercase category codes as display labels', async () => {
    const { getByText, queryByText } = await render(
      <RecentTransactions
        transactions={[createTransaction({ merchant: 'SWIGGY', category: 'FOOD' })]}
        currency="INR"
      />,
    );

    expect(getByText('Swiggy')).toBeTruthy();
    expect(queryByText('SWIGGY')).toBeNull();
    expect(getByText(/Food/)).toBeTruthy();
    expect(queryByText(/FOOD/)).toBeNull();
  });

  it('renders income transactions correctly', async () => {
    const transaction = createTransaction({
      id: 2,
      amount: 50000,
      merchant: 'Company Salary',
      category: 'Salary',
      transactionType: 'INCOME',
      source: 'EMAIL',
      transactionDate: '2026-09-19T10:00:00',
    });

    const { getByText } = await render(
      <RecentTransactions transactions={[transaction]} currency="INR" />,
    );

    expect(getByText('Company Salary')).toBeTruthy();
    expect(getByText(/Salary\s*•/)).toBeTruthy();
    expect(getByText('+ ₹50,000')).toBeTruthy();
    expect(getByText('Income')).toBeTruthy();
  });

  it('renders transactions from different sources', async () => {
    const transactions = [
      createTransaction({
        id: 1,
        merchant: 'Swiggy',
        source: 'EMAIL',
        category: 'Food',
      }),
      createTransaction({
        id: 2,
        merchant: 'Amazon',
        source: 'SMS',
        category: 'Shopping',
      }),
      createTransaction({
        id: 3,
        merchant: 'Uber',
        source: 'MANUAL',
        category: 'Travel',
      }),
    ];

    const { getByText } = await render(
      <RecentTransactions transactions={transactions} currency="INR" />,
    );

    expect(getByText('Swiggy')).toBeTruthy();
    expect(getByText('Amazon')).toBeTruthy();
    expect(getByText('Uber')).toBeTruthy();
  });

  it('renders only the latest four transactions', async () => {
    const transactions = [
      createTransaction({
        id: 1,
        merchant: 'Old Transaction',
        transactionDate: '2026-09-10T10:00:00',
      }),
      createTransaction({
        id: 2,
        merchant: 'Transaction 2',
        transactionDate: '2026-09-16T10:00:00',
      }),
      createTransaction({
        id: 3,
        merchant: 'Transaction 3',
        transactionDate: '2026-09-17T10:00:00',
      }),
      createTransaction({
        id: 4,
        merchant: 'Transaction 4',
        transactionDate: '2026-09-18T10:00:00',
      }),
      createTransaction({
        id: 5,
        merchant: 'Latest Transaction',
        transactionDate: '2026-09-19T10:00:00',
      }),
    ];

    const { getByText, queryByText } = await render(
      <RecentTransactions transactions={transactions} currency="INR" />,
    );

    expect(getByText('Latest Transaction')).toBeTruthy();
    expect(getByText('Transaction 4')).toBeTruthy();
    expect(getByText('Transaction 3')).toBeTruthy();
    expect(getByText('Transaction 2')).toBeTruthy();

    expect(queryByText('Old Transaction')).toBeNull();
  });

  it('sorts transactions by latest transaction date', async () => {
    const transactions = [
      createTransaction({
        id: 1,
        merchant: 'Oldest',
        transactionDate: '2026-09-15T10:00:00',
      }),
      createTransaction({
        id: 2,
        merchant: 'Latest',
        transactionDate: '2026-09-19T20:00:00',
      }),
      createTransaction({
        id: 3,
        merchant: 'Middle',
        transactionDate: '2026-09-17T12:00:00',
      }),
    ];

    const { getAllByText } = await render(
      <RecentTransactions transactions={transactions} currency="INR" />,
    );

    const merchants = getAllByText(/^(Latest|Middle|Oldest)$/);

    expect(merchants.map((item) => item.props.children)).toEqual(['Latest', 'Middle', 'Oldest']);
  });

  it('renders the empty state when there are no transactions', async () => {
    const { getByText } = await render(<RecentTransactions transactions={[]} currency="INR" />);

    expect(getByText('No recent transactions')).toBeTruthy();
  });

  it('renders the empty state when transactions are omitted', async () => {
    const { getByText } = await render(<RecentTransactions currency="INR" />);

    expect(getByText('No recent transactions')).toBeTruthy();
  });

  it('formats large expense amounts correctly', async () => {
    const transaction = createTransaction({
      amount: 125000.5,
      merchant: 'Electronics Store',
    });

    const { getByText } = await render(
      <RecentTransactions transactions={[transaction]} currency="INR" />,
    );

    expect(getByText('- ₹1,25,000.5')).toBeTruthy();
  });

  it('renders the View all button', async () => {
    const { getByRole } = await render(
      <RecentTransactions transactions={[createTransaction()]} currency="INR" />,
    );

    expect(
      getByRole('button', {
        name: 'View all transactions',
      }),
    ).toBeTruthy();
  });

  it('calls onViewAll when View all is pressed', async () => {
    const onViewAll = jest.fn();

    const { getByRole } = await render(
      <RecentTransactions
        transactions={[createTransaction()]}
        currency="INR"
        onViewAll={onViewAll}
      />,
    );

    fireEvent.press(
      getByRole('button', {
        name: 'View all transactions',
      }),
    );

    expect(onViewAll).toHaveBeenCalledTimes(1);
  });

  it('provides accessible labels for transactions', async () => {
    const transaction = createTransaction({
      merchant: 'Swiggy',
      category: 'Food',
      amount: 450,
      transactionType: 'EXPENSE',
    });

    const { getByLabelText } = await render(
      <RecentTransactions transactions={[transaction]} currency="INR" />,
    );

    expect(getByLabelText(/Swiggy.*Food.*Expense/)).toBeTruthy();
  });

  it('provides an accessible summary for the transaction section', async () => {
    const transactions = [
      createTransaction({ id: 1 }),
      createTransaction({
        id: 2,
        merchant: 'Amazon',
      }),
    ];

    const { getByRole } = await render(
      <RecentTransactions transactions={transactions} currency="INR" />,
    );

    const summary = getByRole('summary');

    expect(summary).toBeTruthy();
    expect(summary.props.accessibilityLabel).toContain('Recent Transactions');
    expect(summary.props.accessibilityLabel).toContain('2 transactions shown');
  });

  it('handles long merchant names without failing', async () => {
    const longMerchant = 'Very Long Merchant Name That Should Be Truncated Gracefully';

    const { getByText } = await render(
      <RecentTransactions
        transactions={[
          createTransaction({
            merchant: longMerchant,
          }),
        ]}
        currency="INR"
      />,
    );

    expect(getByText(longMerchant)).toBeTruthy();
  });

  it('falls back to the original date when transaction date is invalid', async () => {
    const transaction = createTransaction({
      transactionDate: 'invalid-date',
    });

    const { getByText } = await render(
      <RecentTransactions transactions={[transaction]} currency="INR" />,
    );

    expect(getByText(/Food.*invalid-date/)).toBeTruthy();
  });
});
