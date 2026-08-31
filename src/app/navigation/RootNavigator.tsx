import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { restoreAuthenticationSession } from '../../features/auth/services';
import { useAppSelector } from '../../store/hooks';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

const RootNavigator = () => {
  const authStatus = useAppSelector((state) => state.auth.status);

  useEffect(() => {
    void restoreAuthenticationSession();
  }, []);

  const renderNavigator = () => {
    switch (authStatus) {
      case 'AUTHENTICATED':
        return <MainNavigator />;

      case 'UNAUTHENTICATED':
        return <AuthNavigator />;

      case 'INITIALIZING':
      default:
        return (
          <View style={styles.startupContainer}>
            <ActivityIndicator />
          </View>
        );
    }
  };

  return <NavigationContainer>{renderNavigator()}</NavigationContainer>;
};

const styles = StyleSheet.create({
  startupContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default RootNavigator;
