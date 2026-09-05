import { fireEvent, render } from '@testing-library/react-native';

import { AppInput } from '../AppInput';

describe('AppInput', () => {
  it('renders the value and calls onChangeText when changed', async () => {
    const onChangeText = jest.fn();

    const { getByDisplayValue } = await render(
      <AppInput value="Initial value" onChangeText={onChangeText} />,
    );

    const input = getByDisplayValue('Initial value');

    expect(input).toBeTruthy();

    fireEvent.changeText(input, 'Updated value');

    expect(onChangeText).toHaveBeenCalledWith('Updated value');
  });

  it('renders the error message', async () => {
    const { getByText } = await render(
      <AppInput label="Email" error="Please enter a valid email" />,
    );

    expect(getByText('Please enter a valid email')).toBeTruthy();
  });

  it('marks the input as disabled when editable is false', async () => {
    const { getByLabelText } = await render(
      <AppInput accessibilityLabel="Email" editable={false} />,
    );

    const input = getByLabelText('Email');

    expect(input.props.accessibilityState).toEqual(
      expect.objectContaining({
        disabled: true,
      }),
    );
  });
});
