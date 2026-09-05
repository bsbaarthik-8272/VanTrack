import { render } from '@testing-library/react-native';

import { LoadingIndicator } from '../LoadingIndicator';

describe('LoadingIndicator', () => {
  it('renders with the default loading accessibility label', async () => {
    const { getByLabelText } = await render(<LoadingIndicator />);

    expect(getByLabelText('Loading')).toBeTruthy();
  });

  it('supports a custom accessibility label', async () => {
    const { getByLabelText } = await render(<LoadingIndicator accessibilityLabel="Loading data" />);

    expect(getByLabelText('Loading data')).toBeTruthy();
  });

  it('configures the progressbar accessibility role', async () => {
    const { getByLabelText } = await render(<LoadingIndicator />);

    const indicator = getByLabelText('Loading');

    expect(indicator.props.accessibilityRole).toBe('progressbar');
  });
});
