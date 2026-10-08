import { fireEvent, render } from '@testing-library/react-native';

import { TransactionForm } from '../TransactionForm';

jest.mock('react-native-ui-datepicker', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    __esModule: true,
    useDefaultStyles: () => ({}),
    default: () => <View testID="transaction-date-picker" />,
  };
});

describe('TransactionForm accessibility', () => {
  describe('transaction type', () => {
    it('exposes Expense and Income as accessible buttons', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      expect(
        getByRole('button', {
          name: 'Expense transaction type',
        }),
      ).toBeTruthy();

      expect(
        getByRole('button', {
          name: 'Income transaction type',
        }),
      ).toBeTruthy();
    });

    it('marks Expense as selected by default', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      expect(
        getByRole('button', {
          name: 'Expense transaction type',
        }).props.accessibilityState.selected,
      ).toBe(true);

      expect(
        getByRole('button', {
          name: 'Income transaction type',
        }).props.accessibilityState.selected,
      ).toBe(false);
    });

    it('updates the selected state when Income is pressed', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      await fireEvent.press(
        getByRole('button', {
          name: 'Income transaction type',
        }),
      );

      expect(
        getByRole('button', {
          name: 'Income transaction type',
        }).props.accessibilityState.selected,
      ).toBe(true);

      expect(
        getByRole('button', {
          name: 'Expense transaction type',
        }).props.accessibilityState.selected,
      ).toBe(false);
    });
  });

  describe('category controls', () => {
    it('exposes visible category pills as accessible buttons', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      expect(getByRole('button', { name: 'Food' })).toBeTruthy();
      expect(getByRole('button', { name: 'Travel' })).toBeTruthy();
      expect(getByRole('button', { name: 'More' })).toBeTruthy();
    });

    it('marks the selected category with accessibility selected state', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      expect(getByRole('button', { name: 'Food' }).props.accessibilityState.selected).toBe(true);

      expect(getByRole('button', { name: 'Travel' }).props.accessibilityState.selected).toBe(false);
    });

    it('exposes More as an accessible button', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      const moreButton = getByRole('button', {
        name: 'More',
      });

      expect(moreButton.props.accessibilityRole).toBe('button');
      expect(moreButton.props.accessibilityState.disabled).toBe(false);
    });

    it('changes More to Less when expanded', async () => {
      const { getByRole, queryByRole } = await render(<TransactionForm mode="create" />);

      await fireEvent.press(
        getByRole('button', {
          name: 'More',
        }),
      );

      expect(
        getByRole('button', {
          name: 'Less',
        }),
      ).toBeTruthy();

      expect(
        queryByRole('button', {
          name: 'More',
        }),
      ).toBeNull();
    });
  });

  describe('form fields', () => {
    it('exposes the amount field with its accessibility label', async () => {
      const { getByLabelText } = await render(<TransactionForm mode="create" />);

      expect(getByLabelText('Transaction amount')).toBeTruthy();
    });

    it('exposes the merchant field with its accessibility label', async () => {
      const { getByLabelText } = await render(<TransactionForm mode="create" />);

      expect(getByLabelText('Merchant')).toBeTruthy();
    });

    it('exposes the transaction date control with its accessibility label', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      expect(
        getByRole('button', {
          name: 'Transaction date',
        }),
      ).toBeTruthy();
    });
  });

  describe('date picker actions', () => {
    it('exposes accessible Cancel and Done actions', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      await fireEvent.press(
        getByRole('button', {
          name: 'Transaction date',
        }),
      );

      expect(
        getByRole('button', {
          name: 'Cancel date and time',
        }),
      ).toBeTruthy();

      expect(
        getByRole('button', {
          name: 'Save date and time',
        }),
      ).toBeTruthy();
    });

    it('closes the picker through the accessible Cancel action', async () => {
      const { getByRole, queryByTestId } = await render(<TransactionForm mode="create" />);

      await fireEvent.press(
        getByRole('button', {
          name: 'Transaction date',
        }),
      );

      expect(queryByTestId('transaction-date-picker')).toBeTruthy();

      await fireEvent.press(
        getByRole('button', {
          name: 'Cancel date and time',
        }),
      );

      expect(queryByTestId('transaction-date-picker')).toBeNull();
    });
  });

  describe('submit button', () => {
    it('has the correct accessibility label in create mode', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" />);

      expect(
        getByRole('button', {
          name: 'Add transaction',
        }),
      ).toBeTruthy();
    });

    it('has the correct accessibility label in edit mode', async () => {
      const { getByRole } = await render(<TransactionForm mode="edit" />);

      expect(
        getByRole('button', {
          name: 'Save transaction changes',
        }),
      ).toBeTruthy();
    });

    it('exposes the submitting state as disabled', async () => {
      const { getByRole } = await render(<TransactionForm mode="create" submitting />);

      const submitButton = getByRole('button', {
        name: 'Add transaction',
      });

      expect(submitButton.props.accessibilityState.disabled).toBe(true);
    });
  });

  describe('form errors', () => {
    it('exposes the form error as an alert', async () => {
      const { getByRole } = await render(
        <TransactionForm
          mode="create"
          errorMessage="Unable to add transaction. Please try again."
        />,
      );

      expect(
        getByRole('alert', {
          name: 'Unable to add transaction. Please try again.',
        }),
      ).toBeTruthy();
    });
  });

  describe('source field', () => {
    it('does not expose a source field', async () => {
      const { queryByLabelText, queryByRole } = await render(<TransactionForm mode="create" />);

      expect(queryByLabelText('Transaction source')).toBeNull();

      expect(
        queryByRole('button', {
          name: 'Transaction source',
        }),
      ).toBeNull();
    });
  });
});
