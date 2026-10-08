import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';

import { EditTransactionScreen } from '../EditTransactionScreen';

const mockGoBack = jest.fn();
const mockRefetch = jest.fn();
const mockMutateAsync = jest.fn();

type MockTransaction = {
  id: number;
  amount: number;
  merchant: string;
  category: string;
  transactionType: string;
  source: string;
  transactionDate: string;
};

type MockTransactionQueryResult = {
  data: MockTransaction | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: jest.Mock;
};

type MockMutationResult = {
  mutateAsync: jest.Mock;
  isPending: boolean;
};

const mockTransaction: MockTransaction = {
  id: 101,
  amount: 1250,
  merchant: 'Amazon',
  category: 'Shopping',
  transactionType: 'EXPENSE',
  source: 'MANUAL',
  transactionDate: '2026-09-25T00:00:00',
};

let mockTransactionQueryResult: MockTransactionQueryResult = {
  data: mockTransaction,
  isLoading: false,
  isError: false,
  error: null,
  refetch: mockRefetch,
};

let mockMutationResult: MockMutationResult = {
  mutateAsync: mockMutateAsync,
  isPending: false,
};

jest.mock('@react-navigation/native', () => ({
  useRoute: () => ({
    params: {
      transactionId: 101,
    },
  }),

  useNavigation: () => ({
    goBack: mockGoBack,
  }),
}));

jest.mock('../../hooks', () => ({
  useTransactionQuery: () => mockTransactionQueryResult,
  useUpdateTransactionMutation: () => mockMutationResult,
}));

jest.mock('../../components', () => {
  const React = require('react');
  const { View, Text, Pressable } = require('react-native');

  return {
    TransactionForm: ({
      defaultValues,
      submitting,
      errorMessage,
      onSubmit,
    }: {
      defaultValues?: Record<string, unknown>;
      submitting?: boolean;
      errorMessage?: string;
      onSubmit?: (values: Record<string, unknown>) => void;
    }) => (
      <View>
        <Text testID="edit-form">{JSON.stringify(defaultValues)}</Text>

        {submitting ? <Text testID="submitting">Saving...</Text> : null}

        {errorMessage ? <Text testID="submit-error">{errorMessage}</Text> : null}

        <Pressable
          testID="submit-edit"
          onPress={() =>
            onSubmit?.({
              amount: '1500',
              merchant: 'Amazon Updated',
              category: 'Shopping',
              transactionType: 'EXPENSE',
              transactionDate: '2026-09-26T18:45:00',
            })
          }
        >
          <Text>Save Changes</Text>
        </Pressable>
      </View>
    ),
    TransactionsHeader: ({ title }: { title: string }) => <Text>{title}</Text>,
  };
});

jest.mock('../../../../shared/components', () => {
  const { View, Text, Pressable } = require('react-native');

  return {
    AppScreen: ({ children }: { children: React.ReactNode }) => <View>{children}</View>,

    LoadingScreen: ({ testID }: { testID?: string }) => (
      <View testID={testID}>
        <Text>Loading</Text>
      </View>
    ),

    AppErrorState: ({ error, onRetry }: { error: { message?: string }; onRetry?: () => void }) => (
      <View>
        <Text testID="error-message">{error?.message}</Text>

        <Pressable testID="retry-button" onPress={onRetry}>
          <Text>Retry</Text>
        </Pressable>
      </View>
    ),
  };
});

jest.mock('../../../../shared/errors', () => ({
  handleAppError: (error: unknown) => ({
    userFacing: {
      message: error instanceof Error ? error.message : 'Something went wrong',
    },
  }),
}));

describe('EditTransactionScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockTransactionQueryResult = {
      data: mockTransaction,
      isLoading: false,
      isError: false,
      error: null,
      refetch: mockRefetch,
    };

    mockMutationResult = {
      mutateAsync: mockMutateAsync,
      isPending: false,
    };

    mockMutateAsync.mockResolvedValue(mockTransaction);
    mockRefetch.mockResolvedValue({});
  });

  it('renders loading state while transaction is loading', async () => {
    mockTransactionQueryResult = {
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
      refetch: mockRefetch,
    };

    const { getByTestId } = await render(<EditTransactionScreen />);

    expect(getByTestId('edit-transaction-loading')).toBeTruthy();
  });

  it('shows transaction loading error and retries the query', async () => {
    const error = new Error('Failed to load transaction');

    mockTransactionQueryResult = {
      data: undefined,
      isLoading: false,
      isError: true,
      error,
      refetch: mockRefetch,
    };

    const { getByTestId } = await render(<EditTransactionScreen />);

    expect(getByTestId('error-message')).toHaveTextContent('Failed to load transaction');

    fireEvent.press(getByTestId('retry-button'));

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('populates the edit form with existing transaction data', async () => {
    const { getByTestId } = await render(<EditTransactionScreen />);

    const formValues = JSON.parse(getByTestId('edit-form').props.children);

    expect(formValues).toEqual({
      amount: '1250',
      merchant: 'Amazon',
      category: 'Shopping',
      transactionType: 'EXPENSE',
      transactionDate: '2026-09-25T00:00:00',
    });

    expect(formValues.source).toBeUndefined();
  });

  it('shows submitting state while update is pending', async () => {
    mockMutationResult = {
      mutateAsync: mockMutateAsync,
      isPending: true,
    };

    const { getByTestId } = await render(<EditTransactionScreen />);

    expect(getByTestId('submitting')).toBeTruthy();
  });

  it('submits the correct update request without source', async () => {
    mockMutateAsync.mockResolvedValue(mockTransaction);

    const { getByTestId } = await render(<EditTransactionScreen />);

    fireEvent.press(getByTestId('submit-edit'));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledTimes(1);
    });

    expect(mockMutateAsync).toHaveBeenCalledWith({
      transactionId: 101,
      request: {
        amount: 1500,
        merchant: 'Amazon Updated',
        category: 'Shopping',
        transactionType: 'EXPENSE',
        transactionDate: '2026-09-26T18:45:00',
      },
    });

    expect(mockMutateAsync.mock.calls[0][0].request).not.toHaveProperty('source');
  });

  it('navigates back after successful update', async () => {
    mockMutateAsync.mockResolvedValue(mockTransaction);

    const { getByTestId } = await render(<EditTransactionScreen />);

    fireEvent.press(getByTestId('submit-edit'));

    await waitFor(() => {
      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });
  });

  it('shows update API error when saving fails', async () => {
    mockMutateAsync.mockRejectedValue(new Error('Unable to update transaction'));

    const { getByTestId } = await render(<EditTransactionScreen />);

    fireEvent.press(getByTestId('submit-edit'));

    await waitFor(() => {
      expect(getByTestId('submit-error')).toHaveTextContent('Unable to update transaction');
    });

    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('does not navigate back when update fails', async () => {
    mockMutateAsync.mockRejectedValue(new Error('Update failed'));

    const { getByTestId } = await render(<EditTransactionScreen />);

    fireEvent.press(getByTestId('submit-edit'));

    await waitFor(() => {
      expect(getByTestId('submit-error')).toBeTruthy();
    });

    expect(mockGoBack).not.toHaveBeenCalled();
  });
});
