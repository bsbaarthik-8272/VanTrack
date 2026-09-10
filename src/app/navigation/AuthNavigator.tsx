import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import { LoginScreen, RegisterScreen } from '../../features/auth/screens';
import { AUTH_ROUTES } from '../../shared/constants/routes';
import { AuthStackParamList } from '../../shared/types/navigation';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator = () => {
  return (
    <AuthStack.Navigator
      initialRouteName={AUTH_ROUTES.LOGIN}
      screenOptions={{
        headerShown: false,
        animation: 'default',
        presentation: 'card',
      }}
    >
      <AuthStack.Screen name={AUTH_ROUTES.LOGIN} component={LoginScreen} />

      <AuthStack.Screen name={AUTH_ROUTES.REGISTER} component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};

export default AuthNavigator;
