import { fireEvent, render } from '@testing-library/react-native';

import { TransactionListFooter } from '../TransactionListFooter';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        border: {
          default: '#D1D5DB',
        },
        surface: '#FFFFFF',
      },
    },
  }),
}));

jest.mock('../TransactionSummary', () => {
  const React = require('react');
  const { Text, View } = require('react-native');

  return {
    TransactionSummary: ({
      totalTransactions,
      currentPage,
      pageSize,
    }: {
      totalTransactions: number;
      currentPage: number;
      pageSize: number;
    }) =>
      React.createElement(
        View,
        {
          testID: 'transaction-summary',
        },
        React.createElement(Text, null, `Summary: ${totalTransactions}-${currentPage}-${pageSize}`),
      ),
  };
});

jest.mock('../TransactionPagination', () => {
  const React = require('react');
  const { Text, View } = require('react-native');

  return {
    TransactionPagination: ({
      currentPage,
      totalPages,
      onPrevious,
      onNext,
      disabled = false,
    }: {
      currentPage: number;
      totalPages: number;
      onPrevious: () => void;
      onNext: () => void;
      disabled?: boolean;
    }) =>
      React.createElement(
        View,
        {
          testID: 'transaction-pagination',
        },

        React.createElement(
          Text,
          {
            testID: 'pagination-current-page',
          },
          String(currentPage),
        ),

        React.createElement(
          Text,
          {
            testID: 'pagination-total-pages',
          },
          String(totalPages),
        ),

        React.createElement(
          View,
          {
            testID: 'pagination-previous',
            onPress: disabled ? undefined : onPrevious,
            disabled,
            accessibilityRole: 'button',
          },
          React.createElement(Text, null, 'Previous'),
        ),

        React.createElement(
          View,
          {
            testID: 'pagination-next',
            onPress: disabled ? undefined : onNext,
            disabled,
            accessibilityRole: 'button',
          },
          React.createElement(Text, null, 'Next'),
        ),

        React.createElement(
          Text,
          {
            testID: 'pagination-disabled',
          },
          String(disabled),
        ),
      ),
  };
});

describe('TransactionListFooter', () => {
  const createDefaultProps = () => ({
    totalTransactions: 125,
    currentPage: 2,
    pageSize: 20,
    totalPages: 7,
    onPrevious: jest.fn(),
    onNext: jest.fn(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the transaction summary', async () => {
      const props = createDefaultProps();

      const { getByTestId, getByText } = await render(<TransactionListFooter {...props} />);

      expect(getByTestId('transaction-summary')).toBeTruthy();

      expect(getByText('Summary: 125-2-20')).toBeTruthy();
    });

    it('renders the transaction pagination', async () => {
      const props = createDefaultProps();

      const { getByTestId } = await render(<TransactionListFooter {...props} />);

      expect(getByTestId('transaction-pagination')).toBeTruthy();
    });
  });

  describe('summary props', () => {
    it('passes totalTransactions, currentPage and pageSize to TransactionSummary', async () => {
      const { getByText } = await render(
        <TransactionListFooter
          totalTransactions={250}
          currentPage={4}
          pageSize={25}
          totalPages={10}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
        />,
      );

      expect(getByText('Summary: 250-4-25')).toBeTruthy();
    });

    it('passes zero total transactions correctly', async () => {
      const { getByText } = await render(
        <TransactionListFooter
          totalTransactions={0}
          currentPage={1}
          pageSize={20}
          totalPages={0}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
        />,
      );

      expect(getByText('Summary: 0-1-20')).toBeTruthy();
    });
  });

  describe('pagination props', () => {
    it('passes currentPage and totalPages to TransactionPagination', async () => {
      const { getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={100}
          currentPage={3}
          pageSize={10}
          totalPages={10}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
        />,
      );

      expect(getByTestId('pagination-current-page').props.children).toBe('3');

      expect(getByTestId('pagination-total-pages').props.children).toBe('10');
    });

    it('passes disabled=true to TransactionPagination', async () => {
      const { getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={100}
          currentPage={3}
          pageSize={10}
          totalPages={10}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
          disabled
        />,
      );

      expect(getByTestId('pagination-disabled').props.children).toBe('true');
    });

    it('passes disabled=false to TransactionPagination by default', async () => {
      const { getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={100}
          currentPage={3}
          pageSize={10}
          totalPages={10}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
        />,
      );

      expect(getByTestId('pagination-disabled').props.children).toBe('false');

      expect(getByTestId('pagination-previous').props.disabled).toBe(false);

      expect(getByTestId('pagination-next').props.disabled).toBe(false);
    });
  });

  describe('navigation callbacks', () => {
    it('passes disabled=false to TransactionPagination by default', async () => {
      const { getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={100}
          currentPage={3}
          pageSize={10}
          totalPages={10}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
        />,
      );

      expect(getByTestId('pagination-disabled').props.children).toBe('false');
    });

    it('calls onNext when the next pagination action is pressed', async () => {
      const onNext = jest.fn();

      const { getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={100}
          currentPage={2}
          pageSize={20}
          totalPages={5}
          onPrevious={jest.fn()}
          onNext={onNext}
        />,
      );

      fireEvent.press(getByTestId('pagination-next'));

      expect(onNext).toHaveBeenCalledTimes(1);
    });

    it('does not call onPrevious when pagination is disabled', async () => {
      const onPrevious = jest.fn();

      const { getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={100}
          currentPage={2}
          pageSize={20}
          totalPages={5}
          onPrevious={onPrevious}
          onNext={jest.fn()}
          disabled
        />,
      );

      fireEvent.press(getByTestId('pagination-previous'));

      expect(onPrevious).not.toHaveBeenCalled();
    });

    it('does not call onNext when pagination is disabled', async () => {
      const onNext = jest.fn();

      const { getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={100}
          currentPage={2}
          pageSize={20}
          totalPages={5}
          onPrevious={jest.fn()}
          onNext={onNext}
          disabled
        />,
      );

      fireEvent.press(getByTestId('pagination-next'));

      expect(onNext).not.toHaveBeenCalled();
    });
  });

  describe('different pagination states', () => {
    it('renders correctly on the first page', async () => {
      const { getByText } = await render(
        <TransactionListFooter
          totalTransactions={45}
          currentPage={1}
          pageSize={10}
          totalPages={5}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
        />,
      );

      expect(getByText('Summary: 45-1-10')).toBeTruthy();
    });

    it('renders correctly on the last page', async () => {
      const { getByText, getByTestId } = await render(
        <TransactionListFooter
          totalTransactions={45}
          currentPage={5}
          pageSize={10}
          totalPages={5}
          onPrevious={jest.fn()}
          onNext={jest.fn()}
        />,
      );

      expect(getByText('Summary: 45-5-10')).toBeTruthy();

      expect(getByTestId('pagination-current-page').props.children).toBe('5');

      expect(getByTestId('pagination-total-pages').props.children).toBe('5');
    });
  });
});
