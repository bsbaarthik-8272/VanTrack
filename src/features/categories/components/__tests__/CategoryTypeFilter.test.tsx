import { fireEvent, render } from '@testing-library/react-native';
import { useState } from 'react';

import { ThemeProvider } from '../../../../shared/theme';
import { CategoryTypeFilter } from '../CategoryTypeFilter';
import type { CategoryFilter } from '../../types';

const FilterHarness = () => {
  const [filter, setFilter] = useState<CategoryFilter>('ALL');

  return <CategoryTypeFilter value={filter} onChange={setFilter} />;
};

describe('CategoryTypeFilter', () => {
  it('exposes and selects All, Expense, and Income filters', async () => {
    const screen = await render(
      <ThemeProvider>
        <FilterHarness />
      </ThemeProvider>,
    );

    const all = screen.getByRole('tab', { name: 'All categories' });
    const expense = screen.getByRole('tab', { name: 'Expense categories' });
    const income = screen.getByRole('tab', { name: 'Income categories' });

    expect(all.props.accessibilityState.selected).toBe(true);
    expect(expense.props.accessibilityState.selected).toBe(false);
    expect(income.props.accessibilityState.selected).toBe(false);

    await fireEvent.press(expense);
    expect(
      screen.getByRole('tab', { name: 'Expense categories' }).props.accessibilityState.selected,
    ).toBe(true);

    await fireEvent.press(income);
    expect(
      screen.getByRole('tab', { name: 'Income categories' }).props.accessibilityState.selected,
    ).toBe(true);

    await fireEvent.press(all);
    expect(
      screen.getByRole('tab', { name: 'All categories' }).props.accessibilityState.selected,
    ).toBe(true);
  });
});
