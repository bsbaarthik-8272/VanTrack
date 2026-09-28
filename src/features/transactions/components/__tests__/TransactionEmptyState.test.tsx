import { fireEvent, render } from '@testing-library/react-native';

import { TransactionEmptyState, type TransactionEmptyStateVariant } from '../TransactionEmptyState';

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
        lg: 24,
      },

      dimensions: {
        iconSize: 24,
      },

      radius: {
        full: 999,
        xl: 16,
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

        heading3: {
          fontSize: 18,
          lineHeight: 24,
        },

        heading1: {
          fontSize: 24,
          lineHeight: 32,
        },
      },
    },
  }),
}));

jest.mock('../../../../shared/components/icons', () => ({
  AppIcon: ({ accessibilityLabel }: { accessibilityLabel?: string }) => {
    const { Text } = require('react-native');

    return <Text accessibilityLabel={accessibilityLabel}>{accessibilityLabel}</Text>;
  },
}));

jest.mock('../../../../shared/components/buttons', () => ({
  AppButton: ({ children, onPress }: { children?: React.ReactNode; onPress?: () => void }) => {
    const { Pressable, Text } = require('react-native');

    return (
      <Pressable accessibilityRole="button" onPress={onPress}>
        <Text>{children}</Text>
      </Pressable>
    );
  },
}));

jest.mock('../../../../shared/components/feedback', () => ({
  AppEmptyState: ({
    title,
    description,
    icon,
    action,
  }: {
    title: string;
    description: string;
    icon?: React.ReactNode;
    action?: React.ReactNode;
  }) => {
    const { View, Text } = require('react-native');

    return (
      <View>
        <Text>{title}</Text>

        <Text>{description}</Text>

        {icon}

        {action}
      </View>
    );
  },
}));

type RenderVariantOptions = {
  variant: TransactionEmptyStateVariant;
  onAddTransaction?: () => void;
  onClearSearch?: () => void;
  onClearFilters?: () => void;
};

const renderEmptyState = (options: RenderVariantOptions) =>
  render(
    <TransactionEmptyState
      variant={options.variant}
      onAddTransaction={options.onAddTransaction}
      onClearSearch={options.onClearSearch}
      onClearFilters={options.onClearFilters}
    />,
  );

describe('TransactionEmptyState', () => {
  describe('NO_TRANSACTIONS', () => {
    it('renders the empty transactions title', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_TRANSACTIONS',
      });

      expect(getByText('No transactions yet')).toBeTruthy();
    });

    it('renders the empty transactions description', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_TRANSACTIONS',
      });

      expect(
        getByText('Start tracking your expenses and income by adding your first transaction.'),
      ).toBeTruthy();
    });

    it('renders the add transaction icon', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_TRANSACTIONS',
      });

      expect(getByText('Add transaction')).toBeTruthy();
    });

    it('renders the Add Transaction button when callback is provided', async () => {
      const onAddTransaction = jest.fn();

      const { getByText } = await renderEmptyState({
        variant: 'NO_TRANSACTIONS',
        onAddTransaction,
      });

      expect(getByText('Add Transaction')).toBeTruthy();
    });

    it('calls onAddTransaction when Add Transaction is pressed', async () => {
      const onAddTransaction = jest.fn();

      const { getByText } = await renderEmptyState({
        variant: 'NO_TRANSACTIONS',
        onAddTransaction,
      });

      fireEvent.press(getByText('Add Transaction'));

      expect(onAddTransaction).toHaveBeenCalledTimes(1);
    });

    it('does not render the Add Transaction button when callback is absent', async () => {
      const { queryByText } = await renderEmptyState({
        variant: 'NO_TRANSACTIONS',
      });

      expect(queryByText('Add Transaction')).toBeNull();
    });
  });

  describe('NO_SEARCH_RESULTS', () => {
    it('renders the search results title', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_SEARCH_RESULTS',
      });

      expect(getByText('No matching transactions')).toBeTruthy();
    });

    it('renders the search results description', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_SEARCH_RESULTS',
      });

      expect(getByText('We could not find any transactions matching your search.')).toBeTruthy();
    });

    it('renders the no search results icon', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_SEARCH_RESULTS',
      });

      expect(getByText('No search results')).toBeTruthy();
    });

    it('renders the Clear Search button when callback is provided', async () => {
      const onClearSearch = jest.fn();

      const { getByText } = await renderEmptyState({
        variant: 'NO_SEARCH_RESULTS',
        onClearSearch,
      });

      expect(getByText('Clear Search')).toBeTruthy();
    });

    it('calls onClearSearch when Clear Search is pressed', async () => {
      const onClearSearch = jest.fn();

      const { getByText } = await renderEmptyState({
        variant: 'NO_SEARCH_RESULTS',
        onClearSearch,
      });

      fireEvent.press(getByText('Clear Search'));

      expect(onClearSearch).toHaveBeenCalledTimes(1);
    });

    it('does not render Clear Search when callback is absent', async () => {
      const { queryByText } = await renderEmptyState({
        variant: 'NO_SEARCH_RESULTS',
      });

      expect(queryByText('Clear Search')).toBeNull();
    });
  });

  describe('NO_FILTER_RESULTS', () => {
    it('renders the filter results title', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_FILTER_RESULTS',
      });

      expect(getByText('No transactions match your filters')).toBeTruthy();
    });

    it('renders the filter results description', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_FILTER_RESULTS',
      });

      expect(
        getByText('Try changing or clearing your filters to see more transactions.'),
      ).toBeTruthy();
    });

    it('renders the no filtered transactions icon', async () => {
      const { getByText } = await renderEmptyState({
        variant: 'NO_FILTER_RESULTS',
      });

      expect(getByText('No filtered transactions')).toBeTruthy();
    });

    it('renders the Clear Filters button when callback is provided', async () => {
      const onClearFilters = jest.fn();

      const { getByText } = await renderEmptyState({
        variant: 'NO_FILTER_RESULTS',
        onClearFilters,
      });

      expect(getByText('Clear Filters')).toBeTruthy();
    });

    it('calls onClearFilters when Clear Filters is pressed', async () => {
      const onClearFilters = jest.fn();

      const { getByText } = await renderEmptyState({
        variant: 'NO_FILTER_RESULTS',
        onClearFilters,
      });

      fireEvent.press(getByText('Clear Filters'));

      expect(onClearFilters).toHaveBeenCalledTimes(1);
    });

    it('does not render Clear Filters when callback is absent', async () => {
      const { queryByText } = await renderEmptyState({
        variant: 'NO_FILTER_RESULTS',
      });

      expect(queryByText('Clear Filters')).toBeNull();
    });
  });

  describe('variant isolation', () => {
    it('does not render search actions for NO_TRANSACTIONS', async () => {
      const { queryByText } = await renderEmptyState({
        variant: 'NO_TRANSACTIONS',
        onAddTransaction: jest.fn(),
        onClearSearch: jest.fn(),
        onClearFilters: jest.fn(),
      });

      expect(queryByText('Clear Search')).toBeNull();

      expect(queryByText('Clear Filters')).toBeNull();

      expect(queryByText('Add Transaction')).toBeTruthy();
    });

    it('does not render filter actions for NO_SEARCH_RESULTS', async () => {
      const { queryByText } = await renderEmptyState({
        variant: 'NO_SEARCH_RESULTS',
        onAddTransaction: jest.fn(),
        onClearSearch: jest.fn(),
        onClearFilters: jest.fn(),
      });

      expect(queryByText('Clear Search')).toBeTruthy();

      expect(queryByText('Clear Filters')).toBeNull();

      expect(queryByText('Add Transaction')).toBeNull();
    });

    it('does not render search or add actions for NO_FILTER_RESULTS', async () => {
      const { queryByText } = await renderEmptyState({
        variant: 'NO_FILTER_RESULTS',
        onAddTransaction: jest.fn(),
        onClearSearch: jest.fn(),
        onClearFilters: jest.fn(),
      });

      expect(queryByText('Clear Filters')).toBeTruthy();

      expect(queryByText('Clear Search')).toBeNull();

      expect(queryByText('Add Transaction')).toBeNull();
    });
  });
});
