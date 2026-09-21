import { render } from '@testing-library/react-native';

import type { DashboardResponse } from '../../types';
import { HighestSpendingCategory } from '../HighestSpendingCategory';

const createDashboard = (overrides: Partial<DashboardResponse> = {}): DashboardResponse => ({
  monthlyIncome: 74750,
  monthlyExpense: 277260,
  monthlySavings: -202510,
  transactionCount: 120,
  highestSpendingCategory: 'Food',
  highestCategoryExpense: 8450,
  recentTransactions: [],
  ...overrides,
});

describe('HighestSpendingCategory', () => {
  it('renders the Highest Spending Category title', async () => {
    const { getByText } = await render(
      <HighestSpendingCategory dashboard={createDashboard()} currency="INR" />,
    );

    expect(getByText('Highest Spending Category')).toBeTruthy();
  });

  it('renders the highest spending category', async () => {
    const { getByText } = await render(
      <HighestSpendingCategory dashboard={createDashboard()} currency="INR" />,
    );

    expect(getByText('Food')).toBeTruthy();
  });

  it('renders the highest spending amount', async () => {
    const { getByText } = await render(
      <HighestSpendingCategory dashboard={createDashboard()} currency="INR" />,
    );

    expect(getByText('₹8,450')).toBeTruthy();
  });

  it('renders the fallback category when dashboard data is unavailable', async () => {
    const { getByText } = await render(<HighestSpendingCategory currency="INR" />);

    expect(getByText('—')).toBeTruthy();
  });

  it('renders zero when dashboard data is unavailable', async () => {
    const { getByText } = await render(<HighestSpendingCategory currency="INR" />);

    expect(getByText('₹0')).toBeTruthy();
  });

  it('renders a different category and amount from dashboard data', async () => {
    const dashboard = createDashboard({
      highestSpendingCategory: 'Travel',
      highestCategoryExpense: 12500,
    });

    const { getByText } = await render(
      <HighestSpendingCategory dashboard={dashboard} currency="INR" />,
    );

    expect(getByText('Travel')).toBeTruthy();
    expect(getByText('₹12,500')).toBeTruthy();
  });

  it('provides an accessible summary', async () => {
    const { getByRole } = await render(
      <HighestSpendingCategory dashboard={createDashboard()} currency="INR" />,
    );

    const summary = getByRole('summary');

    expect(summary).toBeTruthy();

    expect(summary.props.accessibilityLabel).toContain('Highest spending category');

    expect(summary.props.accessibilityLabel).toContain('Food');

    expect(summary.props.accessibilityLabel).toContain('₹8,450');
  });
});
