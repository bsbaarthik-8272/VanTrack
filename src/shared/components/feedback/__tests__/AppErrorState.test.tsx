import { fireEvent, render } from '@testing-library/react-native';

import type { UserFacingError } from '../../../errors';
import { AppErrorState } from '../AppErrorState';

describe('AppErrorState', () => {
  const error: UserFacingError = {
    message: 'Unable to load trips.',
  };

  it('renders the default title and error message', async () => {
    const { getByText } = await render(<AppErrorState error={error} />);

    expect(getByText('Something went wrong')).toBeTruthy();
    expect(getByText('Unable to load trips.')).toBeTruthy();
  });

  it('supports a custom title', async () => {
    const { getByText } = await render(<AppErrorState error={error} title="Trips unavailable" />);

    expect(getByText('Trips unavailable')).toBeTruthy();
  });

  it('calls onRetry when the retry button is pressed', async () => {
    const onRetry = jest.fn();

    const { getByRole } = await render(<AppErrorState error={error} onRetry={onRetry} />);

    fireEvent.press(getByRole('button', { name: 'Try Again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('supports a custom retry label', async () => {
    const onRetry = jest.fn();

    const { getByRole } = await render(
      <AppErrorState error={error} onRetry={onRetry} retryLabel="Retry loading" />,
    );

    expect(getByRole('button', { name: 'Retry loading' })).toBeTruthy();
  });
});
