import { fireEvent, render } from '@testing-library/react-native';

import { ManualTransactionButton } from '../ManualTransactionButton';

describe('ManualTransactionButton', () => {
  it('renders the add transaction button', async () => {
    const { getByRole } = await render(<ManualTransactionButton onPress={jest.fn()} />);

    expect(
      getByRole('button', {
        name: 'Add transaction',
      }),
    ).toBeTruthy();
  });

  it('renders the plus icon', async () => {
    const { getByText } = await render(<ManualTransactionButton onPress={jest.fn()} />);

    expect(getByText('+')).toBeTruthy();
  });

  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();

    const { getByRole } = await render(<ManualTransactionButton onPress={onPress} />);

    fireEvent.press(
      getByRole('button', {
        name: 'Add transaction',
      }),
    );

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('provides the correct accessibility hint', async () => {
    const { getByRole } = await render(<ManualTransactionButton onPress={jest.fn()} />);

    const button = getByRole('button', {
      name: 'Add transaction',
    });

    expect(button.props.accessibilityHint).toBe('Create a manual transaction');
  });
});
