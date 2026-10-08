import { render } from '@testing-library/react-native';

import type { TransactionResponse } from '../../types';
import { getTransactionRelativeDateTime, getTransactionTime } from '../../utils';
import { TransactionCard } from '../TransactionCard';

jest.mock('../../utils', () => ({
  getTransactionTime: jest.fn(),
  getTransactionRelativeDateTime: jest.fn(),
}));

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        primary: '#2563EE',
        background: '#FFFFFF',
        surface: '#FFFFFF',
        surfaceMuted: '#F3F4F6',

        border: {
          subtle: '#E5E7EB',
        },

        text: {
          primary: '#111827',
          heading: '#111827',
          secondary: '#6B7280',
          inverse: '#FFFFFF',
        },

        status: {
          success: '#16A34A',
          error: '#DC2626',
        },
      },

      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
      },

      radius: {
        full: 999,
        xl: 16,
      },

      dimensions: {
        iconSize: 24,
      },

      typography: {
        bodySmall: {
          fontSize: 14,
          lineHeight: 20,
        },

        caption: {
          fontSize: 12,
          lineHeight: 16,
        },

        heading1: {
          fontSize: 24,
          lineHeight: 32,
        },
      },
    },
  }),
}));

/**
 * IMPORTANT:
 * Do not reference imported variables such as Text inside
 * jest.mock() factories because Jest hoists these factories.
 */
jest.mock('../../../../shared/components/icons/AppIcon', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  return {
    AppIcon: ({ accessibilityLabel }: { accessibilityLabel?: string }) =>
      React.createElement(ReactNative.Text, null, accessibilityLabel),
  };
});

jest.mock('../../../../assets/svg', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  const MockIcon = () => React.createElement(ReactNative.Text, null, 'CategoryIcon');

  return {
    BillsIcon: MockIcon,
    EntertainmentIcon: MockIcon,
    FitnessIcon: MockIcon,
    FoodIcon: MockIcon,
    GroceriesIcon: MockIcon,
    HealthIcon: MockIcon,
    HomeTransactionIcon: MockIcon,
    InsuranceIcon: MockIcon,
    SalaryIcon: MockIcon,
    ShoppingIcon: MockIcon,
    TravelIcon: MockIcon,
    UtilityIcon: MockIcon,
  };
});

const mockedGetTransactionTime = getTransactionTime as jest.MockedFunction<
  typeof getTransactionTime
>;

const mockedGetTransactionRelativeDateTime = getTransactionRelativeDateTime as jest.MockedFunction<
  typeof getTransactionRelativeDateTime
>;

const createTransaction = (overrides: Partial<TransactionResponse> = {}): TransactionResponse =>
  ({
    id: 'transaction-1',
    merchant: 'Swiggy',
    category: 'Food',
    amount: 450,
    transactionType: 'EXPENSE',
    transactionDate: '2026-09-24T14:30:00',
    ...overrides,
  }) as TransactionResponse;

describe('TransactionCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedGetTransactionTime.mockReturnValue('2:30 PM');

    mockedGetTransactionRelativeDateTime.mockReturnValue('2 days ago • 2:30 PM');
  });

  it('renders merchant, category, amount and expense label', async () => {
    const { getByText } = await render(<TransactionCard transaction={createTransaction()} />);

    expect(getByText('Swiggy')).toBeTruthy();
    expect(getByText(/Food/)).toBeTruthy();
    expect(getByText(/₹?450|â‚¹450/)).toBeTruthy();
    expect(getByText('Expense')).toBeTruthy();
  });

  it('formats uppercase category codes as display labels', async () => {
    const { getByText, queryByText } = await render(
      <TransactionCard transaction={createTransaction({ merchant: 'SWIGGY', category: 'FOOD' })} />,
    );

    expect(getByText('Swiggy')).toBeTruthy();
    expect(queryByText('SWIGGY')).toBeNull();
    expect(getByText(/Food/)).toBeTruthy();
    expect(queryByText(/FOOD/)).toBeNull();
  });

  it('renders the expense amount with a negative prefix', async () => {
    const { getByText } = await render(
      <TransactionCard
        transaction={createTransaction({
          amount: 1250,
          transactionType: 'EXPENSE',
        })}
      />,
    );

    expect(getByText(/-\s*₹?1,250|-\s*â‚¹1,250/)).toBeTruthy();
  });

  it('renders the income amount with a positive prefix', async () => {
    const { getByText } = await render(
      <TransactionCard
        transaction={createTransaction({
          merchant: 'Salary',
          category: 'Salary',
          amount: 50000,
          transactionType: 'INCOME',
        })}
      />,
    );

    expect(getByText(/\+\s*₹?50,000|\+\s*â‚¹50,000/)).toBeTruthy();

    expect(getByText('Income')).toBeTruthy();
  });

  it('uses the transaction time when relative date mode is disabled', async () => {
    const { getByText } = await render(
      <TransactionCard transaction={createTransaction()} showRelativeDate={false} />,
    );

    expect(mockedGetTransactionTime).toHaveBeenCalledWith('2026-09-24T14:30:00');

    expect(getByText(/Food.*2:30 PM/)).toBeTruthy();

    expect(mockedGetTransactionRelativeDateTime).not.toHaveBeenCalled();
  });

  it('uses the relative date and time when relative date mode is enabled', async () => {
    const { getByText } = await render(
      <TransactionCard transaction={createTransaction()} showRelativeDate />,
    );

    expect(mockedGetTransactionRelativeDateTime).toHaveBeenCalledWith('2026-09-24T14:30:00');

    expect(getByText(/Food.*2 days ago.*2:30 PM/)).toBeTruthy();

    expect(mockedGetTransactionTime).not.toHaveBeenCalled();
  });

  it('renders a category icon for a known category', async () => {
    const { getByText } = await render(
      <TransactionCard
        transaction={createTransaction({
          category: 'Food',
        })}
      />,
    );

    expect(getByText('CategoryIcon')).toBeTruthy();
  });

  it('falls back to AppIcon for an unknown category', async () => {
    const { getByText } = await render(
      <TransactionCard
        transaction={createTransaction({
          category: 'Unknown Category',
        })}
      />,
    );

    expect(getByText('Expense transaction')).toBeTruthy();
  });

  it('has the expected accessibility role and label', async () => {
    const { getByRole } = await render(<TransactionCard transaction={createTransaction()} />);

    const card = getByRole('button');

    expect(card).toBeTruthy();

    expect(card.props.accessibilityLabel).toContain('Swiggy');

    expect(card.props.accessibilityLabel).toContain('Food');

    expect(card.props.accessibilityLabel).toContain('expense');
  });
});
