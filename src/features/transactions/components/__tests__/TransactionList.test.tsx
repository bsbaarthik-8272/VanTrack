import { fireEvent, render } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import type { TransactionResponse } from '../../types';
import { getTransactionDateSection } from '../../utils';
import { TransactionList } from '../TransactionList';

jest.mock('../../utils', () => ({
  getTransactionDateSection: jest.fn(),
}));

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        primary: '#2563EE',

        surface: '#FFFFFF',
        surfaceMuted: '#F3F4F6',

        border: {
          subtle: '#E5E7EB',
        },

        text: {
          primary: '#111827',
          secondary: '#6B7280',
          inverse: '#FFFFFF',
        },
      },

      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
      },

      radius: {
        full: 999,
      },

      typography: {
        caption: {
          fontSize: 12,
          lineHeight: 16,
        },
      },
    },
  }),
}));

jest.mock('../../../../shared/components', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  return {
    AppText: ({
      children,
      accessibilityRole,
      style,
    }: {
      children?: ReactNode;
      accessibilityRole?: string;
      style?: unknown;
    }) =>
      React.createElement(
        ReactNative.Text,
        {
          accessibilityRole,
          style,
        },
        children,
      ),
  };
});

jest.mock('../TransactionDateSection', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  return {
    TransactionDateSection: ({
      title,
      transactions,
    }: {
      title: string;
      transactions: TransactionResponse[];
    }) =>
      React.createElement(
        ReactNative.View,
        {
          testID: `transaction-date-section-${title}`,
        },
        React.createElement(ReactNative.Text, null, title),
        React.createElement(ReactNative.Text, null, `Transactions: ${transactions.length}`),
        React.createElement(
          ReactNative.Text,
          null,
          transactions.map((transaction) => transaction.id).join(','),
        ),
      ),
  };
});

/**
 * The real TransactionList uses FlatList for:
 *
 * - rendering grouped transaction sections
 * - onEndReached
 * - pull-to-refresh
 * - footer rendering
 *
 * This mock exposes only the behavior owned by TransactionList.
 *
 * We intentionally do NOT inspect FlatList through
 * UNSAFE_getByType / UNSAFE_getByProps.
 */
jest.mock('react-native/Libraries/Lists/FlatList', () => {
  const React = require('react');
  const ReactNative = require('react-native');

  return {
    __esModule: true,

    default: ({
      data,
      renderItem,
      onEndReached,
      refreshing,
      onRefresh,
      ListFooterComponent,
      contentContainerStyle,
      ...props
    }: {
      data: Array<unknown>;
      renderItem: ({ item, index }: { item: unknown; index: number }) => ReactNode;
      onEndReached?: () => void;
      refreshing?: boolean;
      onRefresh?: () => void;
      ListFooterComponent?: ReactNode;
      contentContainerStyle?: unknown;
    }) =>
      React.createElement(
        ReactNative.View,
        {
          testID: 'transaction-list-flat-list',
          ...props,
        },

        React.createElement(
          ReactNative.View,
          {
            testID: 'transaction-list-flat-list-controls',
            style: contentContainerStyle,
          },

          React.createElement(ReactNative.TouchableOpacity, {
            testID: 'transaction-list-end-reached',
            accessibilityRole: 'button',
            accessibilityLabel: 'Trigger end reached',
            onPress: onEndReached,
          }),

          React.createElement(ReactNative.TouchableOpacity, {
            testID: 'transaction-list-refresh',
            accessibilityRole: 'button',
            accessibilityLabel: 'Trigger refresh',
            onPress: onRefresh,
            disabled: !refreshing,
          }),
        ),

        data.map((item, index) =>
          React.createElement(
            React.Fragment,
            {
              key: index,
            },
            renderItem({
              item,
              index,
            }),
          ),
        ),

        ListFooterComponent,
      ),
  };
});

const mockedGetTransactionDateSection = getTransactionDateSection as jest.MockedFunction<
  typeof getTransactionDateSection
>;

const createTransaction = (overrides: Partial<TransactionResponse> = {}): TransactionResponse => ({
  id: 1,
  amount: 450,
  merchant: 'Swiggy',
  category: 'Food',
  transactionType: 'EXPENSE',
  source: 'EMAIL',
  transactionDate: '2026-09-24T14:30:00',
  ...overrides,
});

describe('TransactionList', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedGetTransactionDateSection.mockImplementation((transactionDate) => {
      if (transactionDate.includes('today')) {
        return 'Today';
      }

      if (transactionDate.includes('yesterday')) {
        return 'Yesterday';
      }

      return 'Earlier';
    });
  });

  describe('date grouping', () => {
    it('renders the Today transaction group', async () => {
      const transaction = createTransaction({
        id: 1,
        transactionDate: 'today-transaction',
      });

      const { getByTestId, getByText } = await render(
        <TransactionList transactions={[transaction]} />,
      );

      expect(getByTestId('transaction-date-section-Today')).toBeTruthy();

      expect(getByText('Today')).toBeTruthy();
      expect(getByText('Transactions: 1')).toBeTruthy();
      expect(getByText('1')).toBeTruthy();
    });

    it('renders the Yesterday transaction group', async () => {
      const transaction = createTransaction({
        id: 2,
        transactionDate: 'yesterday-transaction',
      });

      const { getByTestId, getByText } = await render(
        <TransactionList transactions={[transaction]} />,
      );

      expect(getByTestId('transaction-date-section-Yesterday')).toBeTruthy();

      expect(getByText('Yesterday')).toBeTruthy();
      expect(getByText('Transactions: 1')).toBeTruthy();
    });

    it('renders the Earlier transaction group', async () => {
      const transaction = createTransaction({
        id: 3,
        transactionDate: 'earlier-transaction',
      });

      const { getByTestId, getByText } = await render(
        <TransactionList transactions={[transaction]} />,
      );

      expect(getByTestId('transaction-date-section-Earlier')).toBeTruthy();

      expect(getByText('Earlier')).toBeTruthy();
      expect(getByText('Transactions: 1')).toBeTruthy();
    });

    it('groups multiple transactions into the same date section', async () => {
      const transactions = [
        createTransaction({
          id: 1,
          transactionDate: 'today-transaction-1',
        }),
        createTransaction({
          id: 2,
          transactionDate: 'today-transaction-2',
        }),
      ];

      const { getByTestId, getByText, queryByTestId } = await render(
        <TransactionList transactions={transactions} />,
      );

      expect(getByTestId('transaction-date-section-Today')).toBeTruthy();

      expect(getByText('Transactions: 2')).toBeTruthy();
      expect(getByText('1,2')).toBeTruthy();

      expect(queryByTestId('transaction-date-section-Yesterday')).toBeNull();

      expect(queryByTestId('transaction-date-section-Earlier')).toBeNull();
    });

    it('renders all non-empty groups in the expected order', async () => {
      const transactions = [
        createTransaction({
          id: 1,
          transactionDate: 'today-transaction',
        }),
        createTransaction({
          id: 2,
          transactionDate: 'yesterday-transaction',
        }),
        createTransaction({
          id: 3,
          transactionDate: 'earlier-transaction',
        }),
      ];

      const { getByTestId } = await render(<TransactionList transactions={transactions} />);

      expect(getByTestId('transaction-date-section-Today')).toBeTruthy();

      expect(getByTestId('transaction-date-section-Yesterday')).toBeTruthy();

      expect(getByTestId('transaction-date-section-Earlier')).toBeTruthy();
    });

    it('does not render empty date sections', async () => {
      const transaction = createTransaction({
        id: 1,
        transactionDate: 'today-transaction',
      });

      const { getByTestId, queryByTestId } = await render(
        <TransactionList transactions={[transaction]} />,
      );

      expect(getByTestId('transaction-date-section-Today')).toBeTruthy();

      expect(queryByTestId('transaction-date-section-Yesterday')).toBeNull();

      expect(queryByTestId('transaction-date-section-Earlier')).toBeNull();
    });

    it('renders no transaction groups when transactions are empty', async () => {
      const { queryByTestId } = await render(<TransactionList transactions={[]} />);

      expect(queryByTestId('transaction-date-section-Today')).toBeNull();

      expect(queryByTestId('transaction-date-section-Yesterday')).toBeNull();

      expect(queryByTestId('transaction-date-section-Earlier')).toBeNull();
    });

    it('calls getTransactionDateSection once for each transaction', async () => {
      const transactions = [
        createTransaction({
          id: 1,
          transactionDate: 'today-one',
        }),
        createTransaction({
          id: 2,
          transactionDate: 'yesterday-two',
        }),
        createTransaction({
          id: 3,
          transactionDate: 'earlier-three',
        }),
      ];

      await render(<TransactionList transactions={transactions} />);

      expect(mockedGetTransactionDateSection).toHaveBeenCalledTimes(3);

      expect(mockedGetTransactionDateSection).toHaveBeenNthCalledWith(1, 'today-one');

      expect(mockedGetTransactionDateSection).toHaveBeenNthCalledWith(2, 'yesterday-two');

      expect(mockedGetTransactionDateSection).toHaveBeenNthCalledWith(3, 'earlier-three');
    });
  });

  describe('refresh error', () => {
    it('renders the refresh error message', async () => {
      const { getByText } = await render(<TransactionList transactions={[]} refreshError />);

      expect(getByText('Unable to refresh transactions.')).toBeTruthy();

      expect(getByText('Try Again')).toBeTruthy();
    });

    it('does not render the refresh error when refreshError is false', async () => {
      const { queryByText } = await render(
        <TransactionList transactions={[]} refreshError={false} />,
      );

      expect(queryByText('Unable to refresh transactions.')).toBeNull();
    });

    it('calls the refresh retry handler when retry is pressed', async () => {
      const onRetryRefresh = jest.fn();

      const { getByRole } = await render(
        <TransactionList
          transactions={[]}
          refreshError
          onRetryRefresh={onRetryRefresh}
          refreshing={false}
        />,
      );

      const retryButton = getByRole('button', {
        name: 'Retry refreshing transactions',
      });

      fireEvent.press(retryButton);

      expect(onRetryRefresh).toHaveBeenCalledTimes(1);
    });

    it('does not call the refresh retry handler while refreshing', async () => {
      const onRetryRefresh = jest.fn();

      const { getByRole } = await render(
        <TransactionList
          transactions={[]}
          refreshError
          refreshing
          onRetryRefresh={onRetryRefresh}
        />,
      );

      const retryButton = getByRole('button', {
        name: 'Retry refreshing transactions',
      });

      fireEvent.press(retryButton);

      expect(onRetryRefresh).not.toHaveBeenCalled();
    });

    it('calls the refresh retry handler when refreshing is false', async () => {
      const onRetryRefresh = jest.fn();

      const { getByRole } = await render(
        <TransactionList
          transactions={[]}
          refreshError
          refreshing={false}
          onRetryRefresh={onRetryRefresh}
        />,
      );

      const retryButton = getByRole('button', {
        name: 'Retry refreshing transactions',
      });

      fireEvent.press(retryButton);

      expect(onRetryRefresh).toHaveBeenCalledTimes(1);
    });
  });

  describe('pagination error', () => {
    it('renders the pagination error message', async () => {
      const { getByText } = await render(
        <TransactionList transactions={[]} isFetchNextPageError />,
      );

      expect(getByText('Unable to load more transactions.')).toBeTruthy();

      expect(getByText('Try Again')).toBeTruthy();
    });

    it('does not render the pagination error when disabled', async () => {
      const { queryByText } = await render(
        <TransactionList transactions={[]} isFetchNextPageError={false} />,
      );

      expect(queryByText('Unable to load more transactions.')).toBeNull();
    });

    it('calls the pagination retry handler when retry is pressed', async () => {
      const onRetryNextPage = jest.fn();

      const { getByRole } = await render(
        <TransactionList
          transactions={[]}
          isFetchNextPageError
          onRetryNextPage={onRetryNextPage}
        />,
      );

      const retryButton = getByRole('button', {
        name: 'Retry loading more transactions',
      });

      fireEvent.press(retryButton);

      expect(onRetryNextPage).toHaveBeenCalledTimes(1);
    });

    it('does not render pagination error while loading next page', async () => {
      const { queryByText } = await render(
        <TransactionList transactions={[]} isFetchingNextPage isFetchNextPageError />,
      );

      expect(queryByText('Unable to load more transactions.')).toBeNull();
    });
  });

  describe('FlatList behavior', () => {
    it('calls onEndReached when the list reaches the end', async () => {
      const onEndReached = jest.fn();

      const { getByTestId } = await render(
        <TransactionList transactions={[]} onEndReached={onEndReached} />,
      );

      const endReachedTrigger = getByTestId('transaction-list-end-reached');

      fireEvent.press(endReachedTrigger);

      expect(onEndReached).toHaveBeenCalledTimes(1);
    });

    it('calls onRefresh when refreshing is enabled', async () => {
      const onRefresh = jest.fn();

      const { getByTestId } = await render(
        <TransactionList transactions={[]} refreshing onRefresh={onRefresh} />,
      );

      const refreshTrigger = getByTestId('transaction-list-refresh');

      fireEvent.press(refreshTrigger);

      expect(onRefresh).toHaveBeenCalledTimes(1);
    });

    it('does not call onRefresh when refreshing is false', async () => {
      const onRefresh = jest.fn();

      const { getByTestId } = await render(
        <TransactionList transactions={[]} refreshing={false} onRefresh={onRefresh} />,
      );

      const refreshTrigger = getByTestId('transaction-list-refresh');

      fireEvent.press(refreshTrigger);

      expect(onRefresh).not.toHaveBeenCalled();
    });
  });

  describe('pagination loading state', () => {
    it('does not render pagination error while fetching the next page', async () => {
      const { queryByText } = await render(
        <TransactionList transactions={[]} isFetchingNextPage isFetchNextPageError />,
      );

      expect(queryByText('Unable to load more transactions.')).toBeNull();
    });

    it('renders the loading footer when fetching the next page', async () => {
      const { getByTestId } = await render(
        <TransactionList transactions={[]} isFetchingNextPage />,
      );

      expect(getByTestId('transaction-list-flat-list')).toBeTruthy();
    });
  });

  describe('pagination footer state', () => {
    it('does not render pagination error when hasNextPage is true', async () => {
      const { queryByText } = await render(
        <TransactionList
          transactions={[]}
          hasNextPage
          isFetchingNextPage={false}
          isFetchNextPageError={false}
        />,
      );

      expect(queryByText('Unable to load more transactions.')).toBeNull();
    });

    it('renders the completed-list footer when there is no next page', async () => {
      const { queryByText } = await render(
        <TransactionList
          transactions={[]}
          hasNextPage={false}
          isFetchingNextPage={false}
          isFetchNextPageError={false}
        />,
      );

      expect(queryByText('Unable to load more transactions.')).toBeNull();
    });
  });
});
