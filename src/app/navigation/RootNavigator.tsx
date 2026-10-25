import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SplashScreen } from '../../features/auth/screens';
import { restoreAuthenticationSession } from '../../features/auth/services';
import {
  type GmailOAuthCompletion,
  GmailOAuthCompletionFeedback,
  useGmailOAuthCompletionListener,
  useGmailOAuthCompletionQuery,
} from '../../features/gmail';
import type { MainStackParamList } from '../../shared/types/navigation';
import { useAppSelector } from '../../store/hooks';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

const SPLASH_MINIMUM_DURATION_MS = 5000;
const navigationRef = createNavigationContainerRef<MainStackParamList>();

const RootNavigator = (): React.JSX.Element => {
  const authStatus = useAppSelector((state) => state.auth.status);

  useGmailOAuthCompletionListener(authStatus === 'AUTHENTICATED');
  const completionQuery = useGmailOAuthCompletionQuery();
  const handledCompletion = useRef<GmailOAuthCompletion | null>(null);
  const [isNavigationReady, setIsNavigationReady] = useState(false);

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
    restoreAuthenticationSession();
  }, []);

  const isStartupComplete = isSplashDurationComplete && authStatus !== 'INITIALIZING';

  useEffect(() => {
    const completion = completionQuery.data;
    if (!completion) {
      handledCompletion.current = null;
      return;
    }
    if (
      !isStartupComplete ||
      authStatus !== 'AUTHENTICATED' ||
      !isNavigationReady ||
      !navigationRef.isReady() ||
      handledCompletion.current === completion
    )
      return;

    handledCompletion.current = completion;
    navigationRef.navigate('MainTabs', {
      screen: 'Profile',
      params: { screen: 'GmailConnection', initial: false },
    });
  }, [authStatus, completionQuery.data, isNavigationReady, isStartupComplete]);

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

  return (
    <View style={styles.container}>
      <NavigationContainer ref={navigationRef} onReady={() => setIsNavigationReady(true)}>
        {renderNavigator()}
      </NavigationContainer>
      {isStartupComplete && authStatus === 'AUTHENTICATED' ? (
        <GmailOAuthCompletionFeedback />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({ container: { flex: 1 } });

export default RootNavigator;
