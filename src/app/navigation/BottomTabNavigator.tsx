import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';

import { AnalyticsScreen } from '../../features/analytics/screens';
import { DashboardScreen } from '../../features/dashboard/screens';
import { ProfileNavigator } from '../../features/profile/navigation';
import { ReportsScreen } from '../../features/reports/screens';
import { TransactionsScreen } from '../../features/transactions/screens';
import { AppBottomBar } from '../../shared/components';
import { TAB_ROUTES } from '../../shared/constants/routes';
import { BottomTabParamList } from '../../shared/types/navigation';

const BottomTab = createBottomTabNavigator<BottomTabParamList>();

const BottomTabNavigator = () => {
  return (
    <BottomTab.Navigator
      backBehavior="firstRoute"
      tabBar={(props) => <AppBottomBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        animation: 'none',
      }}
    >
      <BottomTab.Screen
        name={TAB_ROUTES.DASHBOARD}
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
        }}
      />

      <BottomTab.Screen
        name={TAB_ROUTES.TRANSACTIONS}
        component={TransactionsScreen}
        options={{
          title: 'Transactions',
        }}
      />

      <BottomTab.Screen
        name={TAB_ROUTES.ANALYTICS}
        component={AnalyticsScreen}
        options={{
          title: 'Analytics',
        }}
      />

      <BottomTab.Screen
        name={TAB_ROUTES.REPORTS}
        component={ReportsScreen}
        options={{
          title: 'Reports',
        }}
      />

      <BottomTab.Screen
        name={TAB_ROUTES.PROFILE}
        component={ProfileNavigator}
        options={{
          title: 'Profile',
        }}
      />
    </BottomTab.Navigator>
  );
};

export default BottomTabNavigator;
