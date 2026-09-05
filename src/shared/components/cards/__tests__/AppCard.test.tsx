import { render } from '@testing-library/react-native';

import { AppText } from '../../text';
import { AppCard } from '../AppCard';

describe('AppCard', () => {
  it('renders its children', async () => {
    const { getByText } = await render(
      <AppCard>
        <AppText>Card content</AppText>
      </AppCard>,
    );

    expect(getByText('Card content')).toBeTruthy();
  });

  it('forwards View props', async () => {
    const { getByTestId } = await render(
      <AppCard testID="app-card" accessibilityLabel="Card">
        <AppText>Card content</AppText>
      </AppCard>,
    );

    const card = getByTestId('app-card');

    expect(card.props.accessibilityLabel).toBe('Card');
  });

  it('supports custom padding', async () => {
    const { getByTestId } = await render(
      <AppCard padding="lg" testID="app-card">
        <AppText>Card content</AppText>
      </AppCard>,
    );

    expect(getByTestId('app-card')).toBeTruthy();
  });

  it.each(['none', 'sm', 'md', 'lg'] as const)('supports %s elevation', async (elevation) => {
    const { getByTestId } = await render(
      <AppCard elevation={elevation} testID="app-card">
        <AppText>Card content</AppText>
      </AppCard>,
    );

    expect(getByTestId('app-card')).toBeTruthy();
  });
});
