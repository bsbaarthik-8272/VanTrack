import { act, fireEvent, render, waitFor } from '@testing-library/react-native';

import { transactionsApi } from '../../api';
import { AddTransactionScreen } from '../AddTransactionScreen';

jest.mock('react-native-ui-datepicker', () => {
  const React = require('react');
  const { Pressable, Text } = require('react-native');

  return {
    __esModule: true,
    useDefaultStyles: () => ({}),

    default: ({ onChange }: { onChange?: (selection: { date: Date }) => void }) => (
      <Pressable
        testID="transaction-date-picker"
        onPress={() => {
          onChange?.({ date: new Date(2026, 8, 24, 15, 30) });
        }}
      >
        <Text>Mock Date Picker</Text>
      </Pressable>
    ),
  };
});

jest.mock('../../api', () => ({
  transactionsApi: {
    createTransaction: jest.fn(),
  },
}));

const mockGoBack = jest.fn();
const mockInvalidateQueries = jest.fn().mockResolvedValue(undefined);

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
  }),
}));

jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({
    invalidateQueries: mockInvalidateQueries,
  }),
}));

const mockedCreateTransaction = transactionsApi.createTransaction as jest.MockedFunction<
  typeof transactionsApi.createTransaction
>;

beforeEach(() => {
  jest.clearAllMocks();
  mockInvalidateQueries.mockResolvedValue(undefined);

  mockedCreateTransaction.mockResolvedValue({
    id: 1,
    amount: 450,
    merchant: 'Swiggy',
    category: 'FOOD',
    transactionType: 'EXPENSE',
    source: 'MANUAL',
    transactionDate: '2026-09-24T00:00:00',
  });
});

describe('AddTransactionScreen', () => {
  it('submits a manual transaction to the create API', async () => {
    const { getByLabelText, getByRole, getByTestId } = await render(<AddTransactionScreen />);

    await fireEvent.changeText(getByLabelText('Transaction amount'), '450');

    await fireEvent.changeText(getByLabelText('Merchant'), 'Swiggy');

    await fireEvent.press(
      getByRole('button', {
        name: 'Expense transaction type',
      }),
    );

    await fireEvent.press(
      getByRole('button', {
        name: 'Transaction date',
      }),
    );

    await fireEvent.press(getByTestId('transaction-date-picker'));

    await fireEvent.press(getByRole('button', { name: 'Save date and time' }));

    await fireEvent.press(
      getByRole('button', {
        name: 'Add transaction',
      }),
    );

    await waitFor(() => {
      expect(mockedCreateTransaction).toHaveBeenCalledWith({
        amount: 450,
        merchant: 'Swiggy',
        category: 'FOOD',
        transactionType: 'EXPENSE',
        source: 'MANUAL',
        transactionDate: expect.any(String),
      });
    });

    expect(mockInvalidateQueries).toHaveBeenCalledWith({ queryKey: ['dashboard'] });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({ queryKey: ['analytics'] });
  });

  it('does not navigate back when transaction creation fails', async () => {
    mockedCreateTransaction.mockRejectedValueOnce(new Error('Request failed'));

    const { getByLabelText, getByRole, getByTestId, getByText } = await render(
      <AddTransactionScreen />,
    );

    await fireEvent.changeText(getByLabelText('Transaction amount'), '450');

    await fireEvent.changeText(getByLabelText('Merchant'), 'Swiggy');

    await fireEvent.press(
      getByRole('button', {
        name: 'Transaction date',
      }),
    );

    await fireEvent.press(getByTestId('transaction-date-picker'));

    await fireEvent.press(getByRole('button', { name: 'Save date and time' }));

    await fireEvent.press(
      getByRole('button', {
        name: 'Add transaction',
      }),
    );

    await waitFor(() => {
      expect(getByText('Unable to add transaction. Please try again.')).toBeTruthy();
    });

    expect(mockGoBack).not.toHaveBeenCalled();
  });
});

it('disables the form while the create API request is pending', async () => {
  let resolveRequest:
    ((value: Awaited<ReturnType<typeof transactionsApi.createTransaction>>) => void) | undefined;

  mockedCreateTransaction.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
  );

  const { getByLabelText, getByRole, getByTestId } = await render(<AddTransactionScreen />);

  await fireEvent.changeText(getByLabelText('Transaction amount'), '450');

  await fireEvent.changeText(getByLabelText('Merchant'), 'Swiggy');

  await fireEvent.press(
    getByRole('button', {
      name: 'Transaction date',
    }),
  );

  await fireEvent.press(getByTestId('transaction-date-picker'));

  await fireEvent.press(getByRole('button', { name: 'Save date and time' }));

  const submitButton = getByRole('button', {
    name: 'Add transaction',
  });

  await fireEvent.press(submitButton);

  expect(submitButton.props.accessibilityState).toEqual(
    expect.objectContaining({
      disabled: true,
      busy: true,
    }),
  );

  await act(async () => {
    resolveRequest?.({
      id: 1,
      amount: 450,
      merchant: 'Swiggy',
      category: 'FOOD',
      transactionType: 'EXPENSE',
      source: 'MANUAL',
      transactionDate: '2026-09-24T00:00:00',
    });
    await Promise.resolve();
  });
});

it('displays an error when the create API fails', async () => {
  mockedCreateTransaction.mockRejectedValueOnce(new Error('Request failed'));

  const { getByLabelText, getByRole, getByText, getByTestId } = await render(
    <AddTransactionScreen />,
  );

  await fireEvent.changeText(getByLabelText('Transaction amount'), '450');

  await fireEvent.changeText(getByLabelText('Merchant'), 'Swiggy');

  await fireEvent.press(
    getByRole('button', {
      name: 'Transaction date',
    }),
  );

  await fireEvent.press(getByTestId('transaction-date-picker'));

  await fireEvent.press(getByRole('button', { name: 'Save date and time' }));

  await fireEvent.press(
    getByRole('button', {
      name: 'Add transaction',
    }),
  );

  await waitFor(() => {
    expect(getByRole('alert')).toBeTruthy();
    expect(getByText('Unable to add transaction. Please try again.')).toBeTruthy();
  });
});

it('does not call the API when required fields are missing', async () => {
  const { getByRole } = await render(<AddTransactionScreen />);

  await fireEvent.press(
    getByRole('button', {
      name: 'Add transaction',
    }),
  );

  await waitFor(() => {
    expect(mockedCreateTransaction).not.toHaveBeenCalled();
  });
});
