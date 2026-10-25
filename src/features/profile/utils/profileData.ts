import type { DashboardResponse } from '../../dashboard/types';
import type { GmailConnectionStatus } from '../../gmail/types';
import type { UserProfile } from '../types';

export const PROFILE_INITIAL_FALLBACK = '?';

type ProfileDisplaySource = Partial<Pick<UserProfile, 'name' | 'email'>>;

export const getProfileInitial = (profile?: ProfileDisplaySource | null): string => {
  const name = profile?.name?.trim();

  return name ? name.charAt(0).toUpperCase() : PROFILE_INITIAL_FALLBACK;
};

export const getProfileDisplayName = (profile?: ProfileDisplaySource | null): string => {
  return profile?.name?.trim() || 'User';
};

export const getProfileEmail = (profile?: ProfileDisplaySource | null): string | null => {
  return profile?.email?.trim() || null;
};

export interface FinancialOverviewData {
  monthlyBudget: number | null;
  spent: number | null;
  remaining: number | null;
}

const getFiniteAmount = (value: unknown): number | null => {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

/**
 * Dashboard's monthlyExpense is the current monthly spending candidate.
 * Remaining is deliberately withheld when either input is unavailable, so the
 * UI never fabricates a financial amount from incomplete data.
 */
export const getFinancialOverviewData = (
  profile?: Pick<UserProfile, 'monthlyBudget'> | null,
  dashboard?: Pick<DashboardResponse, 'monthlyExpense'> | null,
): FinancialOverviewData => {
  const monthlyBudget = getFiniteAmount(profile?.monthlyBudget);
  const spent = getFiniteAmount(dashboard?.monthlyExpense);

  return {
    monthlyBudget,
    spent,
    remaining: monthlyBudget === null || spent === null ? null : monthlyBudget - spent,
  };
};

export type ConnectedServiceState =
  'connected' | 'enabled' | 'disconnected' | 'unavailable' | 'loading' | 'error';

export interface ConnectedServiceStatus {
  state: ConnectedServiceState;
  label: string;
}

/**
 * Gmail and SMS feature modules currently expose no API, query, permission, or
 * sync model. Keep their presentation truthful until those feature contracts
 * are implemented.
 */
export const getUnavailableServiceStatus = (): ConnectedServiceStatus => ({
  state: 'unavailable',
  label: 'Unavailable',
});

export const getGmailServiceStatus = (
  status?: GmailConnectionStatus,
  isLoading = false,
  isError = false,
): ConnectedServiceStatus => {
  if (isLoading && !status) return { state: 'loading', label: 'Checking' };
  if (isError && !status) return { state: 'error', label: 'Status unavailable' };
  if (status?.requiresReauthorization) return { state: 'error', label: 'Reconnect' };
  if (status?.connected) return { state: 'connected', label: 'Connected' };

  return { state: 'disconnected', label: 'Not connected' };
};
