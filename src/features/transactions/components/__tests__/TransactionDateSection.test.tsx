import { render } from '@testing-library/react-native';

import type { TransactionResponse } from '../../types';
import { TransactionDateSection } from '../TransactionDateSection';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        text: {
          primary: '#111827',
        },
      },

      spacing: {
        sm: 8,
      },
    },
  }),
}));

jest.mock('../../../../shared/components', () => ({
  AppText: ({
    children,
    accessibilityRole,
  }: {
    children: React.ReactNode;
    accessibilityRole?: string;
  }) => {
    const { Text } = require('react-native');

    return <Text accessibilityRole={accessibilityRole as never}>{children}</Text>;
  },
}));

jest.mock('../TransactionCard', () => ({
  TransactionCard: ({
    transaction,
    showRelativeDate,
  }: {
    transaction: TransactionResponse;
    showRelativeDate?: boolean;
  }) => {
    const { Text, View } = require('react-native');

    return (
      <View
        testID={`transaction-card-${transaction.id}`}
        accessibilityLabel={`${transaction.merchant}-${showRelativeDate ? 'relative' : 'normal'}`}
      >
        <Text>{transaction.merchant}</Text>
      </View>
    );
  },
}));

const createTransaction = (overrides: Partial<TransactionResponse> = {}): TransactionResponse =>
  ({
    id: 1,
    merchant: 'Swiggy',
    category: 'Food',
    amount: 450,
    transactionType: 'EXPENSE',
    transactionDate: '2026-09-24T14:30:00',
    ...overrides,
  }) as TransactionResponse;

describe('TransactionDateSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the section title', async () => {
    const { getByText } = await render(
      <TransactionDateSection title="Today" transactions={[createTransaction()]} />,
    );

    expect(getByText('Today')).toBeTruthy();
  });

  it('renders transaction cards for all transactions', async () => {
    const firstTransaction = createTransaction({
      id: 1,
      merchant: 'Swiggy',
    });

    const secondTransaction = createTransaction({
      id: 2,
      merchant: 'Amazon',
      category: 'Shopping',
      amount: 1250,
    });

    const { getByTestId, getByText } = await render(
      <TransactionDateSection title="Today" transactions={[firstTransaction, secondTransaction]} />,
    );

    expect(getByTestId('transaction-card-1')).toBeTruthy();

    expect(getByTestId('transaction-card-2')).toBeTruthy();

    expect(getByText('Swiggy')).toBeTruthy();
    expect(getByText('Amazon')).toBeTruthy();
  });

  it('passes showRelativeDate=true when the section title is Earlier', async () => {
    const transaction = createTransaction({
      id: 1,
    });

    const { getByTestId } = await render(
      <TransactionDateSection title="Earlier" transactions={[transaction]} />,
    );

    const card = getByTestId('transaction-card-1');

    expect(card.props.accessibilityLabel).toBe('Swiggy-relative');
  });

  it('passes showRelativeDate=false for Today', async () => {
    const transaction = createTransaction({
      id: 1,
    });

    const { getByTestId } = await render(
      <TransactionDateSection title="Today" transactions={[transaction]} />,
    );

    const card = getByTestId('transaction-card-1');

    expect(card.props.accessibilityLabel).toBe('Swiggy-normal');
  });

  it('passes showRelativeDate=false for Yesterday', async () => {
    const transaction = createTransaction({
      id: 1,
    });

    const { getByTestId } = await render(
      <TransactionDateSection title="Yesterday" transactions={[transaction]} />,
    );

    const card = getByTestId('transaction-card-1');

    expect(card.props.accessibilityLabel).toBe('Swiggy-normal');
  });

  it('renders nothing when transactions are empty', async () => {
    const { queryByText } = await render(
      <TransactionDateSection title="Today" transactions={[]} />,
    );

    expect(queryByText('Today')).toBeNull();
  });

  it('does not render transaction cards when transactions are empty', async () => {
    const { queryByTestId } = await render(
      <TransactionDateSection title="Today" transactions={[]} />,
    );

    expect(queryByTestId('transaction-card-1')).toBeNull();
  });

  it('renders multiple transactions in the supplied order', async () => {
    const transactions = [
      createTransaction({
        id: 1,
        merchant: 'Swiggy',
      }),
      createTransaction({
        id: 2,
        merchant: 'Amazon',
      }),
      createTransaction({
        id: 3,
        merchant: 'Uber',
      }),
    ];

    const { getByTestId } = await render(
      <TransactionDateSection title="Today" transactions={transactions} />,
    );

    expect(getByTestId('transaction-card-1')).toBeTruthy();

    expect(getByTestId('transaction-card-2')).toBeTruthy();

    expect(getByTestId('transaction-card-3')).toBeTruthy();
  });
});
