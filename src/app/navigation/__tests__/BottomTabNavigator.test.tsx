import { render } from '@testing-library/react-native';
import React from 'react';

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

jest.mock('../../../features/transactions/screens', () => ({
  TransactionsScreen: () => null,
}));

jest.mock('../../../features/reports/screens', () => ({
  ReportsScreen: () => null,
}));

jest.mock('../../../shared/components', () => ({
  AppBottomBar: () => null,
}));

describe('BottomTabNavigator', () => {
  beforeEach(() => {
    mockScreens.length = 0;
  });

  it('registers ReportsScreen under the Reports tab route', () => {
    render(<BottomTabNavigator />);

    const reportsTab = mockScreens.find((screen) => screen.name === TAB_ROUTES.REPORTS);

    expect(reportsTab).toBeDefined();
    expect(reportsTab?.component).toBe(ReportsScreen);
    expect(reportsTab?.options?.title).toBe('Reports');
  });
});
