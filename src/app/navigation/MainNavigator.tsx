import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { TransactionDetailsScreen } from '../../features/transactions/screens';
import { MAIN_ROUTES } from '../../shared/constants/routes';
import { MainStackParamList } from '../../shared/types/navigation';
import BottomTabNavigator from './BottomTabNavigator';

const MainStack = createNativeStackNavigator<MainStackParamList>();

const EditTransactionPlaceholder = () => null;

const MainNavigator = () => {
  return (
    <MainStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'default',
        presentation: 'card',
      }}
    >
      <MainStack.Screen name={MAIN_ROUTES.MAIN_TABS} component={BottomTabNavigator} />

      <MainStack.Screen
        name={MAIN_ROUTES.TRANSACTION_DETAILS}
        component={TransactionDetailsScreen}
      />

      <MainStack.Screen
        name={MAIN_ROUTES.EDIT_TRANSACTION}
        component={EditTransactionPlaceholder}
      />
    </MainStack.Navigator>
  );
};

export default MainNavigator;
