import { render } from '@testing-library/react-native';

import { AppText } from '../AppText';

describe('AppText', () => {
  it('renders text with the default body variant', async () => {
    const { getByText } = await render(<AppText>Hello</AppText>);

    expect(getByText('Hello')).toBeTruthy();
  });

  it.each([
    'display',
    'heading1',
    'heading2',
    'heading3',
    'body',
    'bodyMedium',
    'bodySmall',
    'caption',
    'button',
    'label',
  ] as const)('renders the %s variant', async (variant) => {
    const { getByText } = await render(<AppText variant={variant}>Variant text</AppText>);

    expect(getByText('Variant text')).toBeTruthy();
  });
});
