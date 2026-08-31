import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthBootstrap } from '../features/auth/components';
import { ErrorBoundary } from '../shared/errors';
import RootNavigator from './navigation/RootNavigator';
import { AppProviders } from './providers';

const App = () => {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AuthBootstrap />

        <SafeAreaProvider>
          <RootNavigator />
        </SafeAreaProvider>
      </AppProviders>
    </ErrorBoundary>
  );
};

export default App;
