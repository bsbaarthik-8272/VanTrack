import { fireEvent, render } from '@testing-library/react-native';

import { sanitizeAmountInput, TransactionForm } from '../TransactionForm';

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

describe('sanitizeAmountInput', () => {
  it('keeps a valid integer amount', () => {
    expect(sanitizeAmountInput('500')).toBe('500');
  });

  it('keeps a valid decimal amount', () => {
    expect(sanitizeAmountInput('500.25')).toBe('500.25');
  });

  it('removes non-numeric characters', () => {
    expect(sanitizeAmountInput('₹500')).toBe('500');
  });

  it('removes letters from the amount', () => {
    expect(sanitizeAmountInput('abc500xyz')).toBe('500');
  });

  it('removes additional decimal points', () => {
    expect(sanitizeAmountInput('500..25')).toBe('500.25');
  });

  it('limits decimal precision to two digits', () => {
    expect(sanitizeAmountInput('500.256')).toBe('500.25');
  });

  it('preserves an empty value while typing', () => {
    expect(sanitizeAmountInput('')).toBe('');
  });

  it('preserves a trailing decimal while typing', () => {
    expect(sanitizeAmountInput('500.')).toBe('500.');
  });
});

describe('TransactionForm category selection', () => {
  it('selects the first visible category by default', async () => {
    const { getByRole } = await render(<TransactionForm mode="create" />);

    expect(getByRole('button', { name: 'Food' }).props.accessibilityState.selected).toBe(true);
    expect(getByRole('button', { name: 'Travel' }).props.accessibilityState.selected).toBe(false);
  });

  it('selects a category when its pill is pressed', async () => {
    const { getByRole } = await render(<TransactionForm mode="create" />);

    await fireEvent.press(getByRole('button', { name: 'Travel' }));

    expect(getByRole('button', { name: 'Travel' }).props.accessibilityState.selected).toBe(true);
    expect(getByRole('button', { name: 'Food' }).props.accessibilityState.selected).toBe(false);
  });

  it('preserves the category value from default values', async () => {
    const { getByRole } = await render(
      <TransactionForm
        mode="edit"
        defaultValues={{
          category: 'TRAVEL',
        }}
      />,
    );

    expect(getByRole('button', { name: 'Travel' }).props.accessibilityState.selected).toBe(true);
  });

  it('does not include All Categories in the category pills', async () => {
    const { getByRole, queryByRole } = await render(<TransactionForm mode="create" />);

    await fireEvent.press(getByRole('button', { name: 'More' }));

    expect(queryByRole('button', { name: 'All Categories' })).toBeNull();
  });
});

describe('TransactionForm date selection', () => {
  it('opens the date picker when transaction date field is pressed', async () => {
    const { getByRole, getByTestId } = await render(<TransactionForm mode="create" />);

    await fireEvent.press(
      getByRole('button', {
        name: 'Transaction date',
      }),
    );

    expect(getByTestId('transaction-date-picker')).toBeTruthy();
  });

  it('closes the date picker when the date field is pressed again', async () => {
    const { getByRole, queryByTestId } = await render(<TransactionForm mode="create" />);
    const dateField = getByRole('button', { name: 'Transaction date' });

    await fireEvent.press(dateField);
    expect(queryByTestId('transaction-date-picker')).toBeTruthy();

    await fireEvent.press(dateField);
    expect(queryByTestId('transaction-date-picker')).toBeNull();
  });

  it('selects a date, updates the form value and closes the picker', async () => {
    const { getByRole, getByTestId, getByText, queryByTestId } = await render(
      <TransactionForm mode="create" />,
    );

    await fireEvent.press(
      getByRole('button', {
        name: 'Transaction date',
      }),
    );

    await fireEvent.press(getByTestId('transaction-date-picker'));

    expect(getByTestId('transaction-date-picker')).toBeTruthy();
    expect(getByText(/24 Sept 2026.*3:30/i)).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: 'Save date and time' }));

    expect(queryByTestId('transaction-date-picker')).toBeNull();

    expect(getByText(/24 Sept 2026/)).toBeTruthy();
    expect(getByText(/3:30/)).toBeTruthy();
  });

  it('displays the existing transaction date in edit mode', async () => {
    const { getByText } = await render(
      <TransactionForm
        mode="edit"
        defaultValues={{
          amount: '500',
          merchant: 'Swiggy',
          category: 'FOOD',
          transactionType: 'EXPENSE',
          transactionDate: '2026-09-24T14:30:00',
        }}
      />,
    );

    expect(getByText(/24 Sept 2026/)).toBeTruthy();
  });
});

describe('TransactionForm source handling', () => {
  it('does not render a source field', async () => {
    const { queryByRole } = await render(<TransactionForm mode="create" />);

    expect(
      queryByRole('button', {
        name: 'Transaction source',
      }),
    ).toBeNull();
  });

  it('does not render a source field in edit mode', async () => {
    const { queryByRole } = await render(<TransactionForm mode="edit" />);

    expect(
      queryByRole('button', {
        name: 'Transaction source',
      }),
    ).toBeNull();
  });
});
