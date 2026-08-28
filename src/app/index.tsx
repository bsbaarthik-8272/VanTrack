import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from './navigation/RootNavigator';
import { AppProviders } from './providers';

const App = () => {
  return (
    <AppProviders>
      <SafeAreaProvider>
        <RootNavigator />
      </SafeAreaProvider>
    </AppProviders>
  );
};

export default App;
