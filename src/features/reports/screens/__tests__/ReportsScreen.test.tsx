import { beforeEach } from '@jest/globals';
import { fireEvent, render, within } from '@testing-library/react-native';

import { useMonthlyAnalyticsQuery } from '../../hooks';
import { ReportsScreen } from '../ReportsScreen';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: jest.fn(),
  }),
}));

jest.mock('../../components/ReportDateRangePicker', () => ({
  ReportDateRangePicker: () => null,
}));

jest.mock('../../hooks', () => ({
  useMonthlyAnalyticsQuery: jest.fn(() => ({
    data: {
      transactionCount: 18,
      totalIncome: 75000,
      totalExpense: 32650,
      savings: 42350,
    },
    isLoading: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  })),
  useMonthlyTrendQuery: jest.fn(() => ({
    data: {
      dailyTrends: [],
      totalIncome: 75000,
      totalExpense: 32650,
      totalSavings: 42350,
    },
    isLoading: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  })),
}));

jest.mock('../../utils', () => ({
  ...jest.requireActual('../../utils'),
  getCurrentAnalyticsPeriod: () => 'July 2026',
}));

jest.mock('../../services', () => ({
  reportExportService: {
    exportReport: jest.fn(),
  },
  reportFileService: {
    write: jest.fn(),
  },
}));

const mockHooks = jest.requireMock('../../hooks') as {
  useMonthlyAnalyticsQuery: jest.Mock;
  useMonthlyTrendQuery: jest.Mock;
};

beforeEach(() => {
  mockHooks.useMonthlyAnalyticsQuery.mockReset();
  mockHooks.useMonthlyTrendQuery.mockReset();

  mockHooks.useMonthlyAnalyticsQuery.mockReturnValue({
    data: {
      transactionCount: 18,
      totalIncome: 75000,
      totalExpense: 32650,
      savings: 42350,
    },
    isLoading: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  });

  mockHooks.useMonthlyTrendQuery.mockReturnValue({
    data: {
      dailyTrends: [],
      totalIncome: 75000,
      totalExpense: 32650,
      totalSavings: 42350,
    },
    isLoading: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  });
});

describe('ReportsScreen', () => {
  it('renders the reports screen sections', async () => {
    const { getByText, getByTestId } = await render(<ReportsScreen />);

    expect(getByText('Reports')).toBeTruthy();
    expect(getByText('Export and review your financial reports')).toBeTruthy();

    expect(getByTestId('report-summary-card')).toBeTruthy();
    expect(getByTestId('quick-export-card')).toBeTruthy();
    expect(getByTestId('report-filters')).toBeTruthy();
    expect(getByTestId('monthly-breakdown-card')).toBeTruthy();
    expect(getByTestId('recent-exports-card')).toBeTruthy();
    expect(getByTestId('generate-report-button')).toBeTruthy();
  });

  it('renders the analytics summary values', async () => {
    const { getByText } = await render(<ReportsScreen />);

    expect(getByText('July 2026')).toBeTruthy();
    expect(getByText('18 transactions')).toBeTruthy();
    expect(getByText('₹75,000')).toBeTruthy();
    expect(getByText('₹32,650')).toBeTruthy();
    expect(getByText('₹42,350')).toBeTruthy();
  });

  it('renders quick export actions', async () => {
    const { getByTestId } = await render(<ReportsScreen />);
    const quickExportCard = within(getByTestId('quick-export-card'));

    expect(quickExportCard.getByText('Export as PDF')).toBeTruthy();
    expect(quickExportCard.getByText('Export as CSV')).toBeTruthy();
  });

  it('renders recent export statuses', async () => {
    const { getByText, getAllByText } = await render(<ReportsScreen />);

    expect(getByText('July 2026.pdf')).toBeTruthy();
    expect(getByText('Today • 1:24 PM')).toBeTruthy();
    expect(getByText('June 2026.csv')).toBeTruthy();
    expect(getByText('Yesterday • 9:10 AM')).toBeTruthy();
    expect(getByText('May 2026.pdf')).toBeTruthy();
    expect(getAllByText('Ready')).toHaveLength(2);
    expect(getByText('Processing')).toBeTruthy();
  });

  it('renders the monthly breakdown without an invented comparison insight', async () => {
    const { getByText } = await render(<ReportsScreen />);

    expect(getByText('Monthly Breakdown')).toBeTruthy();
    expect(getByText('W1')).toBeTruthy();
    expect(getByText('W2')).toBeTruthy();
    expect(getByText('W3')).toBeTruthy();
    expect(getByText('W4')).toBeTruthy();
    expect(getByText('W5')).toBeTruthy();
  });

  it('shows analytics loading indicators independently', async () => {
    const { useMonthlyAnalyticsQuery, useMonthlyTrendQuery } = jest.requireMock('../../hooks') as {
      useMonthlyAnalyticsQuery: jest.Mock;
      useMonthlyTrendQuery: jest.Mock;
    };

    useMonthlyAnalyticsQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });

    useMonthlyTrendQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });

    const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

    expect(getByTestId('reports-summary-loading')).toBeTruthy();
    expect(getByTestId('reports-breakdown-loading')).toBeTruthy();

    expect(queryByTestId('report-summary-card')).toBeNull();
    expect(queryByTestId('monthly-breakdown-card')).toBeNull();

    expect(getByTestId('quick-export-card')).toBeTruthy();
    expect(getByTestId('generate-report-button')).toBeTruthy();
  });

  it('keeps summary data visible while the monthly trend is loading', async () => {
    const { useMonthlyAnalyticsQuery, useMonthlyTrendQuery } = jest.requireMock('../../hooks') as {
      useMonthlyAnalyticsQuery: jest.Mock;
      useMonthlyTrendQuery: jest.Mock;
    };

    useMonthlyAnalyticsQuery.mockReturnValue({
      data: {
        transactionCount: 18,
        totalIncome: 75000,
        totalExpense: 32650,
        savings: 42350,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });

    useMonthlyTrendQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });

    const { getByTestId, getByText, queryByTestId } = await render(<ReportsScreen />);

    expect(getByTestId('report-summary-card')).toBeTruthy();
    expect(getByText('18 transactions')).toBeTruthy();
    expect(getByTestId('reports-breakdown-loading')).toBeTruthy();
    expect(queryByTestId('reports-summary-loading')).toBeNull();
  });

  it('renders the summary empty state when there are no transactions', async () => {
    mockHooks.useMonthlyAnalyticsQuery.mockReturnValue({
      data: {
        transactionCount: 0,
        totalIncome: 0,
        totalExpense: 0,
        savings: 0,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    } as unknown as ReturnType<typeof useMonthlyAnalyticsQuery>);

    const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

    expect(getByTestId('report-summary-empty-state')).toBeTruthy();
    expect(queryByTestId('report-summary-card')).toBeNull();
  });

  it('retries the summary query without retrying the monthly trend query', async () => {
    const summaryRefetch = jest.fn();
    const trendRefetch = jest.fn();

    mockHooks.useMonthlyAnalyticsQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Summary request failed'),
      refetch: summaryRefetch,
    });

    mockHooks.useMonthlyTrendQuery.mockReturnValue({
      data: {
        dailyTrends: [],
        totalIncome: 75000,
        totalExpense: 32650,
        totalSavings: 42350,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: trendRefetch,
    });

    const { getByText } = await render(<ReportsScreen />);

    await fireEvent.press(getByText('Retry summary'));

    expect(summaryRefetch).toHaveBeenCalledTimes(1);
    expect(trendRefetch).not.toHaveBeenCalled();
  });
});
