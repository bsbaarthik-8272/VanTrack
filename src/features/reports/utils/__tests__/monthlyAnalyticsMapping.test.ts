import type { DailyTrendResponse } from '../../types';
import {
  getCurrentAnalyticsPeriod,
  mapDailyTrendsToWeeklyBreakdown,
} from '../monthlyAnalyticsMapping';

describe('monthlyAnalyticsMapping', () => {
  it('groups daily totals into five weekly buckets', () => {
    const trends: DailyTrendResponse[] = [
      {
        date: '2026-07-01',
        income: 1000,
        expense: 200,
        savings: 800,
        transactionCount: 2,
      },
      {
        date: '2026-07-07',
        income: 500,
        expense: 100,
        savings: 400,
        transactionCount: 1,
      },
      {
        date: '2026-07-08',
        income: 2000,
        expense: 300,
        savings: 1700,
        transactionCount: 3,
      },
      {
        date: '2026-07-29',
        income: 3000,
        expense: 600,
        savings: 2400,
        transactionCount: 2,
      },
    ];

    expect(mapDailyTrendsToWeeklyBreakdown(trends)).toEqual([
      { label: 'W1', income: 1500, expense: 300, savings: 1200 },
      { label: 'W2', income: 2000, expense: 300, savings: 1700 },
      { label: 'W3', income: 0, expense: 0, savings: 0 },
      { label: 'W4', income: 0, expense: 0, savings: 0 },
      { label: 'W5', income: 3000, expense: 600, savings: 2400 },
    ]);
  });

  it('returns five zero-value buckets for an empty response', () => {
    expect(mapDailyTrendsToWeeklyBreakdown([])).toEqual([
      { label: 'W1', income: 0, expense: 0, savings: 0 },
      { label: 'W2', income: 0, expense: 0, savings: 0 },
      { label: 'W3', income: 0, expense: 0, savings: 0 },
      { label: 'W4', income: 0, expense: 0, savings: 0 },
      { label: 'W5', income: 0, expense: 0, savings: 0 },
    ]);
  });

  it('returns the current month and year as the period label', () => {
    expect(getCurrentAnalyticsPeriod()).toMatch(/^[A-Z][a-z]+ \d{4}$/);
  });

  it('treats missing financial values as zero', () => {
    const trends = [
      {
        date: '2026-07-01',
        income: 1000,
        expense: 200,
        savings: 800,
        transactionCount: 1,
      },
      {
        date: '2026-07-02',
        income: 500,
        transactionCount: 1,
      },
    ] as unknown as DailyTrendResponse[];

    const result = mapDailyTrendsToWeeklyBreakdown(trends);

    expect(result[0]).toEqual({
      label: 'W1',
      income: 1500,
      expense: 200,
      savings: 800,
    });
  });

  it('ignores trends with invalid dates', () => {
    const trends = [
      {
        date: 'not-a-date',
        income: 10000,
        expense: 5000,
        savings: 5000,
        transactionCount: 1,
      },
      {
        date: '2026-07-01',
        income: 1000,
        expense: 300,
        savings: 700,
        transactionCount: 1,
      },
    ] as DailyTrendResponse[];

    const result = mapDailyTrendsToWeeklyBreakdown(trends);

    expect(result[0]).toEqual({
      label: 'W1',
      income: 1000,
      expense: 300,
      savings: 700,
    });

    expect(result.reduce((sum, week) => sum + week.income, 0)).toBe(1000);
  });
});
