import { fireEvent, render } from '@testing-library/react-native';

import { AppButton } from '../AppButton';

describe('AppButton', () => {
  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();

    const { getByRole } = await render(<AppButton onPress={onPress}>Save</AppButton>);

    fireEvent.press(getByRole('button'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();

    const { getByRole } = await render(
      <AppButton disabled onPress={onPress}>
        Save
      </AppButton>,
    );

    const button = getByRole('button');

    expect(button.props.accessibilityState).toEqual(
      expect.objectContaining({
        disabled: true,
        busy: false,
      }),
    );

    fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows loading state and disables the button', async () => {
    const onPress = jest.fn();

    const { getByRole, queryByText } = await render(
      <AppButton loading onPress={onPress}>
        Save
      </AppButton>,
    );

    const button = getByRole('button');

    expect(button.props.accessibilityState).toEqual(
      expect.objectContaining({
        disabled: true,
        busy: true,
      }),
    );

    expect(queryByText('Save')).toBeNull();

    fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
  });
});
