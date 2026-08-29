import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary } from '../shared/errors';
import RootNavigator from './navigation/RootNavigator';
import { AppProviders } from './providers';

const App = () => {
  return (
    <ErrorBoundary>
      <AppProviders>
        <SafeAreaProvider>
          <RootNavigator />
        </SafeAreaProvider>
      </AppProviders>
    </ErrorBoundary>
  );
};

export default App;
