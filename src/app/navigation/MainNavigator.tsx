import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { MAIN_ROUTES } from '../../shared/constants/routes';
import { MainStackParamList } from '../../shared/types/navigation';
import BottomTabNavigator from './BottomTabNavigator';

const MainStack = createNativeStackNavigator<MainStackParamList>();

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
    </MainStack.Navigator>
  );
};

export default MainNavigator;
