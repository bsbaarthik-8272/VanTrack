import dayjs from 'dayjs';

import type { DailyTrendResponse, ReportMonthlyBreakdownPoint } from '../types';

export const getCurrentAnalyticsPeriod = (): string => {
  return dayjs().format('MMMM YYYY');
};

export const mapDailyTrendsToWeeklyBreakdown = (
  dailyTrends: DailyTrendResponse[],
): ReportMonthlyBreakdownPoint[] => {
  const weeks: ReportMonthlyBreakdownPoint[] = Array.from({ length: 5 }, (_, index) => ({
    label: `W${index + 1}`,
    income: 0,
    expense: 0,
    savings: 0,
  }));

  dailyTrends.forEach((trend) => {
    const date = dayjs(trend.date);

    if (!date.isValid()) {
      return;
    }

    const weekIndex = Math.min(Math.floor((date.date() - 1) / 7), 4);
    const week = weeks[weekIndex];

    week.income += trend.income ?? 0;
    week.expense += trend.expense ?? 0;
    week.savings += trend.savings ?? 0;
  });

  return weeks;
};
