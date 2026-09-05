import { render } from '@testing-library/react-native';

import { LoadingScreen } from '../LoadingScreen';

describe('LoadingScreen', () => {
  it('renders a loading indicator', async () => {
    const { getByLabelText } = await render(<LoadingScreen />);

    expect(getByLabelText('Loading')).toBeTruthy();
  });

  it('renders the loading message when provided', async () => {
    const { getByText, getByLabelText } = await render(
      <LoadingScreen message="Loading trips..." />,
    );

    expect(getByText('Loading trips...')).toBeTruthy();
    expect(getByLabelText('Loading trips...')).toBeTruthy();
  });
});
