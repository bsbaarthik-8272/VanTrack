import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AUTH_ROUTES } from '../../shared/constants/routes';
import { AuthStackParamList } from '../../shared/types/navigation';

type PlaceholderScreenProps = NativeStackScreenProps<AuthStackParamList, keyof AuthStackParamList>;

const PlaceholderScreen = ({ route }: PlaceholderScreenProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{route.name}</Text>
    </View>
  );
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigator = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: true,
        animation: 'default',
        presentation: 'card',
      }}
    >
      <AuthStack.Screen
        name={AUTH_ROUTES.LOGIN}
        component={PlaceholderScreen}
        options={{
          title: 'Login',
        }}
      />

      <AuthStack.Screen
        name={AUTH_ROUTES.REGISTER}
        component={PlaceholderScreen}
        options={{
          title: 'Register',
        }}
      />

      <AuthStack.Screen
        name={AUTH_ROUTES.FORGOT_PASSWORD}
        component={PlaceholderScreen}
        options={{
          title: 'Forgot Password',
        }}
      />
    </AuthStack.Navigator>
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

export default AuthNavigator;
