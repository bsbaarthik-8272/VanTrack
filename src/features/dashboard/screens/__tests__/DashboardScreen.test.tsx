import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { DashboardScreen } from '../DashboardScreen';

const mockNavigate = jest.fn();
const mockRefetchDashboard = jest.fn();

const mockUseDashboardQuery = jest.fn();
const mockUseDashboardComparisonQuery = jest.fn();
const mockUseProfile = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

jest.mock('../../hooks', () => ({
  useDashboardQuery: () => mockUseDashboardQuery(),
  useDashboardComparisonQuery: () => mockUseDashboardComparisonQuery(),
}));

jest.mock('../../../profile', () => ({
  useProfile: () => mockUseProfile(),
}));

jest.mock('../../components', () => {
  const { Button, Text, View } = require('react-native');

  return {
    DashboardHeader: ({ name }: { name: string }) => <Text testID="dashboard-header">{name}</Text>,

    MonthlyOverview: ({
      dashboard,
      comparison,
      currency,
    }: {
      dashboard: unknown;
      comparison: unknown;
      currency?: string;
    }) => (
      <Text testID="monthly-overview">
        {JSON.stringify({
          dashboard,
          comparison,
          currency,
        })}
      </Text>
    ),

    HighestSpendingCategory: ({
      dashboard,
      currency,
    }: {
      dashboard: unknown;
      currency?: string;
    }) => (
      <Text testID="highest-spending-category">
        {JSON.stringify({
          dashboard,
          currency,
        })}
      </Text>
    ),

    RecentTransactions: ({
      transactions,
      currency,
      onViewAll,
    }: {
      transactions: unknown;
      currency?: string;
      onViewAll?: () => void;
    }) => (
      <View>
        <Text testID="recent-transactions">
          {JSON.stringify({
            transactions,
            currency,
          })}
        </Text>

        <Button title="View all transactions" onPress={onViewAll} testID="view-all-transactions" />
      </View>
    ),
  };
});

jest.mock('../../../../shared/components', () => {
  const { Button, Text, View } = require('react-native');

  return {
    AppLoader: ({ fullScreen, message }: { fullScreen?: boolean; message?: string }) => (
      <View testID="app-loader">
        <Text>{fullScreen ? 'Full screen loader' : 'Loader'}</Text>

        {message ? <Text>{message}</Text> : null}
      </View>
    ),

    AppErrorState: ({ error, onRetry }: { error: string; onRetry?: () => void }) => (
      <View testID="app-error-state">
        <Text>{error}</Text>

        <Button title="Retry" onPress={onRetry} testID="retry-button" />
      </View>
    ),

    AppScreen: ({
      children,
      scrollable,
      scrollViewProps,
    }: {
      children: React.ReactNode;
      scrollable?: boolean;
      scrollViewProps?: {
        refreshControl?: React.ReactNode;
      };
    }) => {
      if (scrollable) {
        const refreshControl = scrollViewProps?.refreshControl;

        return (
          <View testID="app-screen">
            <View testID="dashboard-refresh-control">{refreshControl}</View>

            {children}
          </View>
        );
      }

      return <View testID="app-screen">{children}</View>;
    },
  };
});

jest.mock('../../../../shared/errors/errorHandler', () => ({
  handleAppError: jest.fn(() => ({
    userFacing: 'Unable to load dashboard',
  })),
}));

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      spacing: {
        md: 16,
      },
    },
  }),
}));

jest.mock('../../../../shared/constants/routes', () => ({
  TAB_ROUTES: {
    DASHBOARD: 'Dashboard',
    TRANSACTIONS: 'Transactions',
    ANALYTICS: 'Analytics',
    REPORTS: 'Reports',
    PROFILE: 'Profile',
  },
}));

describe('DashboardScreen', () => {
  const dashboard = {
    monthlyIncome: 74750,
    monthlyExpense: 277260,
    monthlySavings: -202510,
    transactionCount: 120,
    highestSpendingCategory: 'Food',
    highestCategoryExpense: 8450,
    recentTransactions: [
      {
        id: 1,
        amount: 450,
        merchant: 'Swiggy',
        category: 'Food',
        transactionType: 'EXPENSE',
        source: 'EMAIL',
        transactionDate: '2026-09-19T18:30:00',
      },
    ],
  };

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
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseDashboardQuery.mockReturnValue({
      data: dashboard,
      isLoading: false,
      isError: false,
      error: null,
      isRefetching: false,
      refetch: mockRefetchDashboard,
    });

    mockUseDashboardComparisonQuery.mockReturnValue({
      data: comparison,
    });

    mockUseProfile.mockReturnValue({
      data: {
        currency: 'INR',
      },
    });
  });

  it('renders the dashboard when data is available', async () => {
    const { getByTestId } = await render(<DashboardScreen />);

    expect(getByTestId('dashboard-header')).toBeTruthy();

    expect(getByTestId('monthly-overview')).toBeTruthy();

    expect(getByTestId('highest-spending-category')).toBeTruthy();

    expect(getByTestId('recent-transactions')).toBeTruthy();
  });

  it('renders the loading state while dashboard is loading', async () => {
    mockUseDashboardQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
      isRefetching: false,
      refetch: mockRefetchDashboard,
    });

    const { getByTestId, getByText } = await render(<DashboardScreen />);

    expect(getByTestId('app-loader')).toBeTruthy();

    expect(getByText('Loading dashboard...')).toBeTruthy();
  });

  it('renders the loading state when dashboard data is unavailable', async () => {
    mockUseDashboardQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      error: null,
      isRefetching: false,
      refetch: mockRefetchDashboard,
    });

    const { getByTestId, getByText } = await render(<DashboardScreen />);

    expect(getByTestId('app-loader')).toBeTruthy();

    expect(getByText('Loading dashboard...')).toBeTruthy();
  });

  it('renders the error state when dashboard loading fails', async () => {
    mockUseDashboardQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Dashboard failed'),
      isRefetching: false,
      refetch: mockRefetchDashboard,
    });

    const { getByTestId, getByText } = await render(<DashboardScreen />);

    expect(getByTestId('app-error-state')).toBeTruthy();

    expect(getByText('Unable to load dashboard')).toBeTruthy();
  });

  it('refetches the dashboard when retry is pressed', async () => {
    mockUseDashboardQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Dashboard failed'),
      isRefetching: false,
      refetch: mockRefetchDashboard,
    });

    const { getByTestId } = await render(<DashboardScreen />);

    fireEvent.press(getByTestId('retry-button'));

    expect(mockRefetchDashboard).toHaveBeenCalledTimes(1);
  });

  it('passes dashboard and comparison data to MonthlyOverview', async () => {
    const { getByTestId } = await render(<DashboardScreen />);

    const content = getByTestId('monthly-overview').props.children;

    expect(content).toContain('"monthlyIncome":74750');

    expect(content).toContain('"monthlyExpense":277260');

    expect(content).toContain('"incomeChangePercentage":-2.92');

    expect(content).toContain('"expenseChangePercentage":13.94');

    expect(content).toContain('"currency":"INR"');
  });

  it('passes dashboard data to HighestSpendingCategory', async () => {
    const { getByTestId } = await render(<DashboardScreen />);

    const content = getByTestId('highest-spending-category').props.children;

    expect(content).toContain('"highestSpendingCategory":"Food"');

    expect(content).toContain('"highestCategoryExpense":8450');

    expect(content).toContain('"currency":"INR"');
  });

  it('passes recent transactions and currency to RecentTransactions', async () => {
    const { getByTestId } = await render(<DashboardScreen />);

    const content = getByTestId('recent-transactions').props.children;

    expect(content).toContain('"merchant":"Swiggy"');

    expect(content).toContain('"category":"Food"');

    expect(content).toContain('"source":"EMAIL"');

    expect(content).toContain('"currency":"INR"');
  });

  it('navigates to Transactions when View all is pressed', async () => {
    const { getByTestId } = await render(<DashboardScreen />);

    fireEvent.press(getByTestId('view-all-transactions'));

    expect(mockNavigate).toHaveBeenCalledWith('Transactions');
  });

  it('refetches dashboard when pull to refresh is triggered', async () => {
    const { getByTestId } = await render(<DashboardScreen />);

    const refreshControlContainer = getByTestId('dashboard-refresh-control');

    const refreshControl = refreshControlContainer.props.children;

    expect(refreshControl.props.refreshing).toBe(false);

    refreshControl.props.onRefresh();

    expect(mockRefetchDashboard).toHaveBeenCalledTimes(1);
  });

  it('passes the refetching state to RefreshControl', async () => {
    mockUseDashboardQuery.mockReturnValue({
      data: dashboard,
      isLoading: false,
      isError: false,
      error: null,
      isRefetching: true,
      refetch: mockRefetchDashboard,
    });

    const { getByTestId } = await render(<DashboardScreen />);

    const refreshControlContainer = getByTestId('dashboard-refresh-control');

    const refreshControl = refreshControlContainer.props.children;

    expect(refreshControl.props.refreshing).toBe(true);
  });

  it('uses the profile currency when profile data is available', async () => {
    mockUseProfile.mockReturnValue({
      data: {
        currency: 'USD',
      },
    });

    const { getByTestId } = await render(<DashboardScreen />);

    const content = getByTestId('monthly-overview').props.children;

    expect(content).toContain('"currency":"USD"');
  });

  it('works when profile data is unavailable', async () => {
    mockUseProfile.mockReturnValue({
      data: undefined,
    });

    const { getByTestId } = await render(<DashboardScreen />);

    expect(getByTestId('dashboard-header')).toBeTruthy();

    expect(getByTestId('monthly-overview')).toBeTruthy();

    expect(getByTestId('highest-spending-category')).toBeTruthy();

    expect(getByTestId('recent-transactions')).toBeTruthy();
  });
});
