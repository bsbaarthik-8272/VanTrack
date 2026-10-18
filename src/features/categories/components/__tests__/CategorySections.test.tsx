import { render } from '@testing-library/react-native';

import { ThemeProvider } from '../../../../shared/theme';
import { AllCategoriesSection } from '../AllCategoriesSection';
import { FrequentlyUsedSection } from '../FrequentlyUsedSection';

jest.mock('../CategoryRow', () => {
  const { Text } = require('react-native');

  return {
    CategoryRow: ({
      category,
      showMetrics,
    }: {
      category: { name: string };
      showMetrics?: boolean;
    }) => <Text>{`${showMetrics ? 'Frequent' : 'All'} ${category.name}`}</Text>,
  };
});

const category = (name: string) => ({
  id: name.toUpperCase(),
  name,
  transactionType: 'EXPENSE' as const,
  iconBackground: '#FFFFFF',
  amount: 0,
  transactionCount: 0,
});

describe('category sections', () => {
  it('renders frequent rows and its no-activity state', async () => {
    const populated = await render(
      <ThemeProvider>
        <FrequentlyUsedSection categories={[category('Food'), category('Travel')]} currency="INR" />
      </ThemeProvider>,
    );

    expect(populated.getByText('Frequently Used')).toBeTruthy();
    expect(populated.getByText('Frequent Food')).toBeTruthy();
    expect(populated.getByText('Frequent Travel')).toBeTruthy();

    const empty = await render(
      <ThemeProvider>
        <FrequentlyUsedSection categories={[]} currency="INR" />
      </ThemeProvider>,
    );

    expect(empty.getByText('No category activity yet')).toBeTruthy();
  });

  it('renders all supplied categories and its filtered empty state', async () => {
    const populated = await render(
      <ThemeProvider>
        <AllCategoriesSection
          categories={[category('A very long category name'), category('Bills')]}
        />
      </ThemeProvider>,
    );

    expect(populated.getByText('All Categories')).toBeTruthy();
    expect(populated.getByText('All A very long category name')).toBeTruthy();
    expect(populated.getByText('All Bills')).toBeTruthy();

    const empty = await render(
      <ThemeProvider>
        <AllCategoriesSection categories={[]} />
      </ThemeProvider>,
    );

    expect(empty.getByText('No categories found')).toBeTruthy();
  });
});
