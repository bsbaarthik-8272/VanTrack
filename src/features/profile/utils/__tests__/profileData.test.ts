import {
  getFinancialOverviewData,
  getGmailServiceStatus,
  getProfileDisplayName,
  getProfileEmail,
  getProfileInitial,
  getUnavailableServiceStatus,
} from '../profileData';

describe('profile data mapping', () => {
  it('derives safe profile display values when optional API values are missing', () => {
    expect(getProfileInitial({ name: '  aarthik ' })).toBe('A');
    expect(getProfileInitial({ name: '' })).toBe('?');
    expect(getProfileDisplayName({ name: '  ' })).toBe('User');
    expect(getProfileEmail({ email: '  ' })).toBeNull();
  });

  it('maps compatible budget and monthly spending and preserves overspending', () => {
    expect(getFinancialOverviewData({ monthlyBudget: 40000 }, { monthlyExpense: 32650 })).toEqual({
      monthlyBudget: 40000,
      spent: 32650,
      remaining: 7350,
    });

    expect(getFinancialOverviewData({ monthlyBudget: 100 }, { monthlyExpense: 150 })).toEqual({
      monthlyBudget: 100,
      spent: 150,
      remaining: -50,
    });
  });

  it('does not fabricate values when budget or spending is unavailable', () => {
    expect(getFinancialOverviewData(undefined, { monthlyExpense: 20 })).toEqual({
      monthlyBudget: null,
      spent: 20,
      remaining: null,
    });
    expect(getFinancialOverviewData({ monthlyBudget: 0 }, undefined)).toEqual({
      monthlyBudget: 0,
      spent: null,
      remaining: null,
    });
  });

  it('reports services as unavailable until their feature contracts exist', () => {
    expect(getUnavailableServiceStatus()).toEqual({ state: 'unavailable', label: 'Unavailable' });
  });

  it('maps backend-confirmed Gmail status truthfully for the Profile return path', () => {
    expect(
      getGmailServiceStatus({
        connected: true,
        emailAddress: 'user@gmail.com',
        connectedAt: '2026-10-20T10:30:00',
        requiresReauthorization: false,
        lastSuccessfulSyncAt: null,
      }),
    ).toEqual({ state: 'connected', label: 'Connected' });

    expect(
      getGmailServiceStatus({
        connected: true,
        emailAddress: 'user@gmail.com',
        connectedAt: '2026-10-20T10:30:00',
        requiresReauthorization: true,
        lastSuccessfulSyncAt: null,
      }),
    ).toEqual({ state: 'error', label: 'Reconnect' });

    expect(getGmailServiceStatus(undefined, true)).toEqual({ state: 'loading', label: 'Checking' });
    expect(getGmailServiceStatus(undefined, false, true)).toEqual({
      state: 'error',
      label: 'Status unavailable',
    });
  });
});
