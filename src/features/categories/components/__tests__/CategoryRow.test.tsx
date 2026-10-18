import { render } from '@testing-library/react-native';

import { ThemeProvider } from '../../../../shared/theme';
import { CategoryIconTile } from '../CategoryIconTile';
import { CategoryRow } from '../CategoryRow';

jest.mock('../../../../assets/svg', () => ({
  FoodIcon: () => {
    const { Text } = require('react-native');
    return <Text>Food SVG</Text>;
  },
}));

const category = {
  id: 'FOOD',
  name: 'Food',
  transactionType: 'EXPENSE' as const,
  icon: 'food' as const,
  iconBackground: '#DBEAFE',
  amount: 24800,
  transactionCount: 248,
};

describe('category row and icon tile', () => {
  it('renders mapped icons, name, count, and amount for frequent categories', async () => {
    const screen = await render(
      <ThemeProvider>
        <CategoryRow category={category} currency="INR" showMetrics />
      </ThemeProvider>,
    );

    expect(screen.getByText('Food SVG')).toBeTruthy();
    expect(screen.getByText('Food')).toBeTruthy();
    expect(screen.getByText('248 Transactions')).toBeTruthy();
    expect(screen.getByText(/24,800/)).toBeTruthy();
    expect(screen.getByLabelText(/Food, 248 transactions/i)).toBeTruthy();
  });

  it('renders a consistent fallback icon for an unmapped category', async () => {
    const screen = await render(
      <ThemeProvider>
        <CategoryIconTile backgroundColor="#F1F5F9" label="Bonus" />
      </ThemeProvider>,
    );

    expect(screen.getByText('📦')).toBeTruthy();
    expect(screen.getByLabelText('Bonus category icon')).toBeTruthy();
  });
});
