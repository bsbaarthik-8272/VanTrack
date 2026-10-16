import type { AnalyticsPeriod } from '../types';

/**
 * Feature-scoped keys for Analytics server state.
 *
 * Transaction mutations can invalidate `ANALYTICS_QUERY_KEYS.all` to refetch
 * every affected Analytics view without touching Reports' separate cache.
 */
export const ANALYTICS_QUERY_KEYS = {
  all: ['analytics'] as const,
  summary: (period: AnalyticsPeriod) => ['analytics', 'summary', period] as const,
  categories: ['analytics', 'categories'] as const,
  monthlyTrend: ['analytics', 'monthly-trend'] as const,
};
