import { QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { Provider as ReduxProvider } from 'react-redux';

import { store } from '../../store/store';
import { queryClient } from '../queryClient';

export const AppProviders = ({ children }: PropsWithChildren) => {
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ReduxProvider>
  );
};
