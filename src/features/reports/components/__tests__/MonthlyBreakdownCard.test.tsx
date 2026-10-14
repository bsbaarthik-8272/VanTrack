import { fireEvent, render } from '@testing-library/react-native';

import type { ReportMonthlyBreakdownPoint } from '../../types';
import { MonthlyBreakdownCard } from '../MonthlyBreakdownCard';

describe('MonthlyBreakdownCard', () => {
  const sampleData: ReportMonthlyBreakdownPoint[] = [
    {
      label: 'W1',
      income: 12000,
      expense: 5000,
      savings: 7000,
    },
    {
      label: 'W2',
      income: 15000,
      expense: 8000,
      savings: 7000,
    },
  ];

  it('renders an empty state when no breakdown data is available', async () => {
    const { getByTestId, getByText, queryByText } = await render(
      <MonthlyBreakdownCard data={[]} period="July 2026" />,
    );

    expect(getByTestId('monthly-breakdown-card')).toBeTruthy();
    expect(getByTestId('monthly-breakdown-empty-state')).toBeTruthy();
    expect(getByText('No breakdown available')).toBeTruthy();

    expect(
      getByText('Income and expense trends will appear here when transaction data is available.'),
    ).toBeTruthy();

    expect(queryByText('Monthly Breakdown')).toBeNull();
  });

  it('renders the chart and legend when breakdown data is available', async () => {
    const { getByTestId, getByText, queryByTestId } = await render(
      <MonthlyBreakdownCard data={sampleData} period="July 2026" />,
    );

    expect(getByTestId('monthly-breakdown-card')).toBeTruthy();
    expect(queryByTestId('monthly-breakdown-empty-state')).toBeNull();

    expect(getByText('Monthly Breakdown')).toBeTruthy();
    expect(getByText('Income vs Expense · July 2026')).toBeTruthy();
    expect(getByText('W1')).toBeTruthy();
    expect(getByText('W2')).toBeTruthy();
    expect(getByText('Income')).toBeTruthy();
    expect(getByText('Expense')).toBeTruthy();
  });

  it('highlights the selected bar and displays its value tag', async () => {
    const { getByRole, getByText, queryByText } = await render(
      <MonthlyBreakdownCard data={sampleData} period="July 2026" />,
    );
    const incomeBar = getByRole('button', { name: 'W1 income ₹12,000' });
    const expenseBar = getByRole('button', { name: 'W1 expense ₹5,000' });

    expect(queryByText('₹12,000')).toBeNull();

    await fireEvent.press(expenseBar);

    expect(getByText('₹5,000').props.numberOfLines).toBe(1);
    expect(getByRole('button', { name: 'W1 expense ₹5,000' }).props.accessibilityState).toEqual({
      selected: true,
    });

    await fireEvent.press(incomeBar);

    expect(getByText('₹12,000')).toBeTruthy();
    expect(queryByText('₹5,000')).toBeNull();
    expect(getByRole('button', { name: 'W1 income ₹12,000' }).props.accessibilityState).toEqual({
      selected: true,
    });
  });
});
