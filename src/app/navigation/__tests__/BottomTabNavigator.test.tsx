import { render, waitFor } from '@testing-library/react-native';
import React from 'react';

import { AnalyticsScreen } from '../../../features/analytics/screens';
import { ProfileNavigator } from '../../../features/profile/navigation';
import { ReportsScreen } from '../../../features/reports/screens';
import { TAB_ROUTES } from '../../../shared/constants/routes';
import BottomTabNavigator from '../BottomTabNavigator';

const mockScreens: Array<{
  name: string;
  component: React.ComponentType<unknown>;
  options?: { title?: string };
}> = [];

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    Screen: (props: {
      name: string;
      component: React.ComponentType<unknown>;
      options?: { title?: string };
    }) => {
      mockScreens.push(props);
      return null;
    },
  }),
}));

jest.mock('../../../features/dashboard/screens', () => ({
  DashboardScreen: () => null,
}));

jest.mock('../../../features/analytics/screens', () => ({
  AnalyticsScreen: () => null,
}));

jest.mock('../../../features/transactions/screens', () => ({
  TransactionsScreen: () => null,
}));

jest.mock('../../../features/reports/screens', () => ({
  ReportsScreen: () => null,
}));

jest.mock('../../../features/profile/navigation', () => ({
  ProfileNavigator: () => null,
}));

jest.mock('../../../shared/components', () => ({
  AppBottomBar: () => null,
}));

describe('BottomTabNavigator', () => {
  beforeEach(() => {
    mockScreens.length = 0;
  });

  it('registers ReportsScreen under the Reports tab route', async () => {
    render(<BottomTabNavigator />);

    await waitFor(() => {
      expect(mockScreens).toHaveLength(5);
    });

    const reportsTab = mockScreens.find((screen) => screen.name === TAB_ROUTES.REPORTS);

    expect(reportsTab).toBeDefined();
    expect(reportsTab?.component).toBe(ReportsScreen);
    expect(reportsTab?.options?.title).toBe('Reports');
  });

  it('registers AnalyticsScreen under the existing Analytics tab route', async () => {
    render(<BottomTabNavigator />);

    await waitFor(() => {
      expect(mockScreens).toHaveLength(5);
    });

    const analyticsTab = mockScreens.find((screen) => screen.name === TAB_ROUTES.ANALYTICS);

    expect(analyticsTab).toBeDefined();
    expect(analyticsTab?.component).toBe(AnalyticsScreen);
    expect(analyticsTab?.options?.title).toBe('Analytics');
  });

  it('registers the Profile navigator under the existing Profile tab route', async () => {
    render(<BottomTabNavigator />);

    await waitFor(() => {
      expect(mockScreens).toHaveLength(5);
    });

    const profileTab = mockScreens.find((screen) => screen.name === TAB_ROUTES.PROFILE);

    expect(profileTab).toBeDefined();
    expect(profileTab?.component).toBe(ProfileNavigator);
    expect(profileTab?.options?.title).toBe('Profile');
  });
});
