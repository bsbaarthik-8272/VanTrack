import { apiClient } from '../../../../shared/api';
import { getAnalyticsSummary, getCategoryAnalytics, getMonthlyTrend } from '../analyticsApi';

jest.mock('../../../../shared/api', () => ({
  apiClient: {
    get: jest.fn(),
  },
}));

const mockedApiClient = jest.mocked(apiClient);

describe('analyticsApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each(['daily', 'weekly', 'monthly'] as const)(
    'requests the %s summary endpoint',
    async (period) => {
      const data = { totalIncome: 100, totalExpense: 40, savings: 60, transactionCount: 2 };
      mockedApiClient.get.mockResolvedValue({ data });

      await expect(getAnalyticsSummary(period)).resolves.toEqual(data);

      expect(mockedApiClient.get).toHaveBeenCalledWith(`/api/v1/analytics/${period}`);
    },
  );

  it('requests the category analytics endpoint', async () => {
    const data = { categories: [], highestSpendingCategory: 'Food', highestExpense: 100 };
    mockedApiClient.get.mockResolvedValue({ data });

    await expect(getCategoryAnalytics()).resolves.toEqual(data);

    expect(mockedApiClient.get).toHaveBeenCalledWith('/api/v1/analytics/categories');
  });

  it('requests the current-month trend endpoint', async () => {
    const data = { dailyTrends: [], totalIncome: 100, totalExpense: 40, totalSavings: 60 };
    mockedApiClient.get.mockResolvedValue({ data });

    await expect(getMonthlyTrend()).resolves.toEqual(data);

    expect(mockedApiClient.get).toHaveBeenCalledWith('/api/v1/analytics/monthly-trend');
  });
});
