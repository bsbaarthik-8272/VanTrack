import { render } from '@testing-library/react-native';

import { TransactionSummary, type TransactionSummaryProps } from '../TransactionSummary';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      spacing: {
        md: 16,
        sm: 8,
      },
      colors: {
        text: {
          secondary: '#6B7280',
        },
      },
      typography: {
        bodySmall: {
          fontSize: 14,
          lineHeight: 20,
        },
      },
    },
  }),
}));

describe('TransactionSummary', () => {
  const defaultProps: TransactionSummaryProps = {
    totalTransactions: 100,
    currentPage: 1,
    pageSize: 20,
  };

  const renderSummary = async (props: Partial<TransactionSummaryProps> = {}) => {
    return await render(<TransactionSummary {...defaultProps} {...props} />);
  };

  describe('rendering', () => {
    it('renders the transaction summary', async () => {
      const { getByText } = await renderSummary();

      expect(getByText('Showing 1-20 of 100 transactions')).toBeTruthy();
    });

    it('renders the correct range on the first page', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 50,
        currentPage: 1,
        pageSize: 10,
      });

      expect(getByText('Showing 1-10 of 50 transactions')).toBeTruthy();
    });

    it('renders the correct range on a middle page', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 50,
        currentPage: 3,
        pageSize: 10,
      });

      expect(getByText('Showing 21-30 of 50 transactions')).toBeTruthy();
    });

    it('renders the correct range on the last partial page', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 45,
        currentPage: 5,
        pageSize: 10,
      });

      expect(getByText('Showing 41-45 of 45 transactions')).toBeTruthy();
    });

    it('does not exceed the total transaction count', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 25,
        currentPage: 3,
        pageSize: 10,
      });

      expect(getByText('Showing 21-25 of 25 transactions')).toBeTruthy();
    });
  });

  describe('empty state', () => {
    it('renders "No transactions" when totalTransactions is zero', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 0,
        currentPage: 1,
        pageSize: 20,
      });

      expect(getByText('No transactions')).toBeTruthy();
    });

    it('does not render a showing range when there are no transactions', async () => {
      const { queryByText } = await renderSummary({
        totalTransactions: 0,
        currentPage: 1,
        pageSize: 20,
      });

      expect(queryByText(/Showing .* transactions/)).toBeNull();
    });
  });

  describe('pagination calculations', () => {
    it('calculates the start index correctly', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 100,
        currentPage: 4,
        pageSize: 20,
      });

      expect(getByText('Showing 61-80 of 100 transactions')).toBeTruthy();
    });

    it('handles a page size of 1', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 5,
        currentPage: 3,
        pageSize: 1,
      });

      expect(getByText('Showing 3-3 of 5 transactions')).toBeTruthy();
    });

    it('handles a total smaller than the page size', async () => {
      const { getByText } = await renderSummary({
        totalTransactions: 7,
        currentPage: 1,
        pageSize: 20,
      });

      expect(getByText('Showing 1-7 of 7 transactions')).toBeTruthy();
    });
  });

  describe('accessibility', () => {
    it('renders the summary text with text accessibility role', async () => {
      const { getByRole } = await renderSummary();

      expect(getByRole('text')).toBeTruthy();
    });

    it('renders the empty state with text accessibility role', async () => {
      const { getByRole } = await renderSummary({
        totalTransactions: 0,
      });

      expect(getByRole('text')).toBeTruthy();
    });
  });
});
