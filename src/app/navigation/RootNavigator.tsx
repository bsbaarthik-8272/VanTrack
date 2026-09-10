import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';

import { SplashScreen } from '../../features/auth/screens';
import { restoreAuthenticationSession } from '../../features/auth/services';
import { useAppSelector } from '../../store/hooks';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

const SPLASH_MINIMUM_DURATION_MS = 5000;

const RootNavigator = (): React.JSX.Element => {
  const authStatus = useAppSelector((state) => state.auth.status);

  const [isSplashDurationComplete, setIsSplashDurationComplete] = useState(false);

  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setIsSplashDurationComplete(true);
    }, SPLASH_MINIMUM_DURATION_MS);

    return () => {
      clearTimeout(splashTimer);
    };
  }, []);

  useEffect(() => {
    void restoreAuthenticationSession();
  }, []);

  const isStartupComplete = isSplashDurationComplete && authStatus !== 'INITIALIZING';

  const renderNavigator = (): React.JSX.Element => {
    if (!isStartupComplete) {
      return <SplashScreen />;
    }

    switch (authStatus) {
      case 'AUTHENTICATED':
        return <MainNavigator />;

      case 'UNAUTHENTICATED':
      default:
        return <AuthNavigator />;
    }
  };

  return <NavigationContainer>{renderNavigator()}</NavigationContainer>;
};

export default RootNavigator;
