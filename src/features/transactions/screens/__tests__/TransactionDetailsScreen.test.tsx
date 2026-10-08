import { fireEvent, render } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import type { TransactionResponse } from '../../types';

jest.mock('react-native-ui-datepicker', () => ({
  __esModule: true,
  useDefaultStyles: () => ({}),
  default: () => null,
}));

const mockGoBack = jest.fn();
const mockNavigate = jest.fn();
const mockRefetch = jest.fn();
const mockMutateAsync = jest.fn();
const mockInvalidateQueries = jest.fn();

const mockTransaction: TransactionResponse = {
  id: 123,
  merchant: 'Swiggy',
  amount: 450,
  category: 'Food',
  transactionType: 'EXPENSE',
  source: 'MANUAL',
  transactionDate: '2026-09-28T18:30:00',
};

type MockTransactionQueryResult = {
  data: TransactionResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: jest.Mock;
};

const mockTransactionQueryResult: MockTransactionQueryResult = {
  data: mockTransaction,
  isLoading: false,
  isError: false,
  error: null,
  refetch: mockRefetch,
};

const mockDeleteMutationResult = {
  mutateAsync: mockMutateAsync,
  isPending: false,
};

/**
 * React Native's Jest Modal mock does not surface content
 * to the test tree.
 *
 * Replace the shared modal wrapper so the confirmation
 * flow remains testable.
 */
jest.mock('../../../../shared/components', () => {
  const React = require('react');
  const { Pressable: RNPressable, Text: RNText, View: RNView } = require('react-native');

  return {
    AppButton: ({
      accessibilityLabel,
      children,
      disabled = false,
      loading = false,
      onPress,
    }: {
      accessibilityLabel?: string;
      children: ReactNode;
      disabled?: boolean;
      loading?: boolean;
      onPress?: () => void;
    }) => (
      <RNPressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{
          disabled: disabled || loading,
          busy: loading,
        }}
        disabled={disabled || loading}
        onPress={onPress}
      >
        <RNText>{children}</RNText>
      </RNPressable>
    ),

    AppErrorState: ({ error, onRetry }: { error: { message: string }; onRetry?: () => void }) => (
      <RNView>
        <RNText>Something went wrong</RNText>
        <RNText>{error.message}</RNText>

        {onRetry ? (
          <RNPressable accessibilityLabel="Try Again" accessibilityRole="button" onPress={onRetry}>
            <RNText>Try Again</RNText>
          </RNPressable>
        ) : null}
      </RNView>
    ),

    AppModal: ({
      children,
      onClose,
      testID,
      visible,
    }: {
      children: ReactNode;
      onClose?: () => void;
      testID?: string;
      visible?: boolean;
    }) =>
      visible ? (
        <RNView testID={testID}>
          {onClose ? (
            <RNPressable accessibilityLabel="Close" accessibilityRole="button" onPress={onClose} />
          ) : null}

          {children}
        </RNView>
      ) : null,

    AppScreen: ({ children }: { children: ReactNode }) => <RNView>{children}</RNView>,

    AppText: ({ children }: { children: ReactNode }) => <RNText>{children}</RNText>,

    LoadingScreen: ({ testID }: { testID?: string }) => <RNView testID={testID} />,
  };
});

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    navigate: mockNavigate,
  }),

  useRoute: () => ({
    params: {
      transactionId: 123,
    },
  }),
}));

jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({
    invalidateQueries: mockInvalidateQueries,
  }),
}));

jest.mock('../../hooks', () => ({
  useTransactionQuery: (): MockTransactionQueryResult => mockTransactionQueryResult,

  useDeleteTransactionMutation: () => mockDeleteMutationResult,
}));

const { TransactionDetailsScreen } =
  require('../TransactionDetailsScreen') as typeof import('../TransactionDetailsScreen');

describe('TransactionDetailsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockTransactionQueryResult.data = mockTransaction;
    mockTransactionQueryResult.isLoading = false;
    mockTransactionQueryResult.isError = false;
    mockTransactionQueryResult.error = null;

    mockDeleteMutationResult.isPending = false;

    mockRefetch.mockResolvedValue({
      data: mockTransaction,
    });

    mockMutateAsync.mockResolvedValue(undefined);

    mockInvalidateQueries.mockResolvedValue(undefined);
  });

  describe('successful transaction details state', () => {
    it('renders the transaction details header', async () => {
      const { getByText, getByRole } = await render(<TransactionDetailsScreen />);

      expect(getByText('Transaction Details')).toBeTruthy();

      expect(
        getByRole('button', {
          name: 'Go back',
        }),
      ).toBeTruthy();
    });

    it('renders transaction amount', async () => {
      const { getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('- ₹450')).toBeTruthy();
    });

    it('renders transaction merchant', async () => {
      const { getAllByText } = await render(<TransactionDetailsScreen />);

      expect(getAllByText('Swiggy').length).toBeGreaterThanOrEqual(1);
    });

    it('renders transaction category', async () => {
      const { getAllByText } = await render(<TransactionDetailsScreen />);

      expect(getAllByText('Food')).toHaveLength(2);
    });

    it('renders transaction type', async () => {
      const { getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('Expense')).toBeTruthy();
    });

    it('renders transaction source', async () => {
      const { getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('MANUAL')).toBeTruthy();
    });

    it('renders transaction date', async () => {
      const { getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('28 Sept 2026')).toBeTruthy();
    });

    it('renders the edit action for manual transactions', async () => {
      const { getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('Edit Transaction')).toBeTruthy();
    });

    it('renders the delete action for manual transactions', async () => {
      const { getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('Delete Transaction')).toBeTruthy();
    });

    it('renders the edit action as an enabled button', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      const editButton = getByRole('button', {
        name: 'Edit transaction',
      });

      expect(editButton).toBeTruthy();

      expect(editButton.props.accessibilityState?.disabled).toBe(false);
    });

    it('renders the delete action as an enabled button', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      const deleteButton = getByRole('button', {
        name: 'Delete transaction',
      });

      expect(deleteButton).toBeTruthy();

      expect(deleteButton.props.accessibilityState?.disabled).toBe(false);
    });

    it('calls navigation goBack when the back button is pressed', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      const backButton = getByRole('button', {
        name: 'Go back',
      });

      fireEvent.press(backButton);

      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });

    it('navigates to Edit Transaction with the correct transaction id', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      const editButton = getByRole('button', {
        name: 'Edit transaction',
      });

      fireEvent.press(editButton);

      expect(mockNavigate).toHaveBeenCalledTimes(1);

      expect(mockNavigate).toHaveBeenCalledWith('EditTransaction', {
        transactionId: 123,
      });
    });

    it('renders both edit and delete actions', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      expect(
        getByRole('button', {
          name: 'Edit transaction',
        }),
      ).toBeTruthy();

      expect(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      ).toBeTruthy();
    });
  });

  describe('non-manual transaction state', () => {
    beforeEach(() => {
      mockTransactionQueryResult.data = {
        ...mockTransaction,
        source: 'EMAIL',
      };
    });

    it('does not render the edit action for non-manual transactions', async () => {
      const { queryByRole } = await render(<TransactionDetailsScreen />);

      expect(
        queryByRole('button', {
          name: 'Edit transaction',
        }),
      ).toBeNull();
    });

    it('does not render the delete action for non-manual transactions', async () => {
      const { queryByRole } = await render(<TransactionDetailsScreen />);

      expect(
        queryByRole('button', {
          name: 'Delete transaction',
        }),
      ).toBeNull();
    });
  });

  describe('loading state', () => {
    it('renders the loading screen while transaction is loading', async () => {
      mockTransactionQueryResult.data = undefined;
      mockTransactionQueryResult.isLoading = true;

      const { getByTestId } = await render(<TransactionDetailsScreen />);

      expect(getByTestId('transaction-details-loading')).toBeTruthy();
    });
  });

  describe('error state', () => {
    it('renders the error state when transaction loading fails', async () => {
      mockTransactionQueryResult.data = undefined;
      mockTransactionQueryResult.isLoading = false;
      mockTransactionQueryResult.isError = true;
      mockTransactionQueryResult.error = new Error('Transaction request failed');

      const { getByRole, getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('Something went wrong')).toBeTruthy();

      expect(getByText('Something went wrong. Please try again.')).toBeTruthy();

      expect(
        getByRole('button', {
          name: 'Try Again',
        }),
      ).toBeTruthy();
    });

    it('renders the error state when transaction data is unavailable', async () => {
      mockTransactionQueryResult.data = undefined;
      mockTransactionQueryResult.isLoading = false;
      mockTransactionQueryResult.isError = false;
      mockTransactionQueryResult.error = null;

      const { getByText } = await render(<TransactionDetailsScreen />);

      expect(getByText('Something went wrong')).toBeTruthy();

      expect(getByText('Something went wrong. Please try again.')).toBeTruthy();
    });
  });

  describe('retry behavior', () => {
    it('calls refetch when retry is pressed', async () => {
      mockTransactionQueryResult.data = undefined;
      mockTransactionQueryResult.isLoading = false;
      mockTransactionQueryResult.isError = true;
      mockTransactionQueryResult.error = new Error('Transaction request failed');

      const { getByRole } = await render(<TransactionDetailsScreen />);

      const retryButton = getByRole('button', {
        name: 'Try Again',
      });

      fireEvent.press(retryButton);

      expect(mockRefetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('delete confirmation', () => {
    it('opens the delete confirmation modal when delete is pressed', async () => {
      const { getByRole, getByTestId, getByText } = await render(<TransactionDetailsScreen />);

      const deleteButton = getByRole('button', {
        name: 'Delete transaction',
      });

      fireEvent.press(deleteButton);

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      expect(getByTestId('delete-transaction-modal')).toBeTruthy();

      expect(getByText('Are you sure you want to delete this transaction?')).toBeTruthy();
    });

    it('does not call delete API when confirmation modal is cancelled', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      fireEvent.press(
        getByRole('button', {
          name: 'Cancel delete',
        }),
      );

      expect(mockMutateAsync).not.toHaveBeenCalled();
      expect(mockGoBack).not.toHaveBeenCalled();
    });

    it('closes the confirmation modal using the close button', async () => {
      const { getByRole, queryByTestId } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      expect(queryByTestId('delete-transaction-modal')).toBeTruthy();

      fireEvent.press(
        getByRole('button', {
          name: 'Close',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      expect(queryByTestId('delete-transaction-modal')).toBeNull();
    });
  });

  describe('delete success flow', () => {
    it('calls delete mutation with the correct transaction id', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      fireEvent.press(
        getByRole('button', {
          name: 'Confirm delete',
        }),
      );

      expect(mockMutateAsync).toHaveBeenCalledTimes(1);

      expect(mockMutateAsync).toHaveBeenCalledWith(123);
    });

    it('invalidates transaction queries after successful deletion', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      fireEvent.press(
        getByRole('button', {
          name: 'Confirm delete',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(() => resolve());
      });

      expect(mockInvalidateQueries).toHaveBeenCalledTimes(1);

      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['transactions'],
      });
    });

    it('navigates back after successful deletion', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      fireEvent.press(
        getByRole('button', {
          name: 'Confirm delete',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(() => resolve());
      });

      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });

    it('closes the confirmation modal after successful deletion', async () => {
      const { getByRole, queryByTestId } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      expect(queryByTestId('delete-transaction-modal')).toBeTruthy();

      fireEvent.press(
        getByRole('button', {
          name: 'Confirm delete',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(() => resolve());
      });

      expect(queryByTestId('delete-transaction-modal')).toBeNull();
    });
  });

  describe('delete error flow', () => {
    it('stays on the details screen when deletion fails', async () => {
      mockMutateAsync.mockRejectedValueOnce(new Error('Delete transaction failed'));

      const { getByRole, getByText } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      fireEvent.press(
        getByRole('button', {
          name: 'Confirm delete',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(() => resolve());
      });

      expect(mockGoBack).not.toHaveBeenCalled();

      expect(getByText('Something went wrong')).toBeTruthy();

      expect(getByText('Something went wrong. Please try again.')).toBeTruthy();
    });

    it('does not invalidate queries when deletion fails', async () => {
      mockMutateAsync.mockRejectedValueOnce(new Error('Delete transaction failed'));

      const { getByRole } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      fireEvent.press(
        getByRole('button', {
          name: 'Confirm delete',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(() => resolve());
      });

      expect(mockInvalidateQueries).not.toHaveBeenCalled();

      expect(mockGoBack).not.toHaveBeenCalled();
    });

    it('retries deletion when delete error retry is pressed', async () => {
      mockMutateAsync
        .mockRejectedValueOnce(new Error('Delete transaction failed'))
        .mockResolvedValueOnce(undefined);

      const { getByRole } = await render(<TransactionDetailsScreen />);

      fireEvent.press(
        getByRole('button', {
          name: 'Delete transaction',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

      fireEvent.press(
        getByRole('button', {
          name: 'Confirm delete',
        }),
      );

      await new Promise<void>((resolve) => {
        setImmediate(() => resolve());
      });

      const retryButton = getByRole('button', {
        name: 'Try Again',
      });

      fireEvent.press(retryButton);

      await new Promise<void>((resolve) => {
        setImmediate(() => resolve());
      });

      expect(mockMutateAsync).toHaveBeenCalledTimes(2);

      expect(mockMutateAsync).toHaveBeenNthCalledWith(1, 123);

      expect(mockMutateAsync).toHaveBeenNthCalledWith(2, 123);
    });

    it('calls navigation goBack when the back button is pressed', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      const backButton = getByRole('button', {
        name: 'Go back',
      });

      fireEvent.press(backButton);

      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });

    it('navigates to Edit Transaction with the correct transaction id', async () => {
      const { getByRole } = await render(<TransactionDetailsScreen />);

      const editButton = getByRole('button', {
        name: 'Edit transaction',
      });

      fireEvent.press(editButton);

      expect(mockNavigate).toHaveBeenCalledTimes(1);

      expect(mockNavigate).toHaveBeenCalledWith('EditTransaction', {
        transactionId: 123,
      });
    });
  });
});
