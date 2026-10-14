import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DashboardScreen } from '../../features/dashboard/screens';
import { ReportsScreen } from '../../features/reports/screens';
import { TransactionsScreen } from '../../features/transactions/screens';
import { AppBottomBar } from '../../shared/components';
import { TAB_ROUTES } from '../../shared/constants/routes';
import { BottomTabParamList } from '../../shared/types/navigation';

type PlaceholderScreenProps = {
  title: string;
};

const PlaceholderScreen = ({ title }: PlaceholderScreenProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const AnalyticsScreen = () => <PlaceholderScreen title="Analytics" />;

const ProfileScreen = () => <PlaceholderScreen title="Profile" />;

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
        component={ProfileScreen}
        options={{
          title: 'Profile',
        }}
      />
    </BottomTab.Navigator>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 24,
  },
});

export default BottomTabNavigator;
