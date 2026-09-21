import { render } from '@testing-library/react-native';

import type { DashboardResponse, MonthlyComparisonResponse } from '../../types';
import { MonthlyOverview } from '../MonthlyOverview';

const dashboard = {
  monthlyExpense: 277260,
  monthlyIncome: 74750,
  monthlySavings: -202510,
} as DashboardResponse;

const comparison = {
  currentMonthIncome: 74750,
  previousMonthIncome: 77000,
  incomeChangePercentage: -2.92,

  currentMonthExpense: 277260,
  previousMonthExpense: 243340,
  expenseChangePercentage: 13.94,

  currentMonthSavings: -202510,
  previousMonthSavings: -166340,
  savingsChangePercentage: 21.74,

  currentMonthTransactionCount: 120,
  previousMonthTransactionCount: 100,
} as MonthlyComparisonResponse;

describe('MonthlyOverview', () => {
  it('renders the Monthly Overview title', async () => {
    const { getByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    expect(getByText('Monthly Overview')).toBeTruthy();
  });

  it('renders the monthly expense from dashboard data', async () => {
    const { getByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    expect(getByText('₹2,77,260.00')).toBeTruthy();
  });

  it('renders the monthly income from dashboard data', async () => {
    const { getByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    expect(getByText(/74,750\.00/)).toBeTruthy();
  });

  it('renders the monthly savings from dashboard data', async () => {
    const { getByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    expect(getByText('-₹2,02,510.00')).toBeTruthy();
  });

  it('renders the comparison percentages from the comparison API', async () => {
    const { getByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    expect(getByText('Income -2.92%')).toBeTruthy();
    expect(getByText('Expense +13.94%')).toBeTruthy();
    expect(getByText('Savings +21.74%')).toBeTruthy();
  });

  it('renders the correct comparison indicators', async () => {
    const { getAllByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    expect(getAllByText('↓')).toHaveLength(1);
    expect(getAllByText('↑')).toHaveLength(2);
  });

  it('renders "Compared to last month"', async () => {
    const { getByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    expect(getByText('Compared to last month')).toBeTruthy();
  });

  it('falls back to zero when dashboard data is unavailable', async () => {
    const { getAllByText } = await render(<MonthlyOverview currency="INR" />);

    expect(getAllByText('₹0.00')).toHaveLength(3);
  });

  it('falls back to zero when comparison data is unavailable', async () => {
    const { getByText } = await render(<MonthlyOverview dashboard={dashboard} currency="INR" />);

    expect(getByText('Income 0%')).toBeTruthy();
    expect(getByText('Expense 0%')).toBeTruthy();
    expect(getByText('Savings 0%')).toBeTruthy();
  });

  it('uses zero comparison values when comparison percentages are missing', async () => {
    const incompleteComparison = {
      currentMonthIncome: 74750,
      previousMonthIncome: 77000,

      currentMonthExpense: 277260,
      previousMonthExpense: 243340,

      currentMonthSavings: -202510,
      previousMonthSavings: -166340,

      currentMonthTransactionCount: 120,
      previousMonthTransactionCount: 100,
    } as MonthlyComparisonResponse;

    const { getByText } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={incompleteComparison} currency="INR" />,
    );

    expect(getByText('Income 0%')).toBeTruthy();
    expect(getByText('Expense 0%')).toBeTruthy();
    expect(getByText('Savings 0%')).toBeTruthy();
  });

  it('provides an accessible monthly overview summary', async () => {
    const { getByRole } = await render(
      <MonthlyOverview dashboard={dashboard} comparison={comparison} currency="INR" />,
    );

    const summary = getByRole('summary');

    expect(summary).toBeTruthy();

    expect(summary.props.accessibilityLabel).toContain('Monthly overview');

    expect(summary.props.accessibilityLabel).toContain('Income change -2.92 percent');

    expect(summary.props.accessibilityLabel).toContain('Expense change 13.94 percent');

    expect(summary.props.accessibilityLabel).toContain('Savings change 21.74 percent');
  });
});
