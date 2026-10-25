import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Linking } from 'react-native';

import { GmailOAuthCompletionFeedback } from '../../components/GmailOAuthCompletionFeedback';
import { useGmailOAuthCompletionListener } from '../useGmailOAuthCompletionListener';

jest.mock('../../api', () => ({
  gmailApi: {
    getConnectionStatus: jest.fn().mockResolvedValue({
      connected: false,
      emailAddress: null,
      connectedAt: null,
      requiresReauthorization: false,
      lastSuccessfulSyncAt: null,
    }),
  },
}));

jest.mock('../../../../shared/components', () => {
  const { Text } = require('react-native');
  return { AppFeedback: ({ title }: { title: string }) => <Text>{title}</Text> };
});

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({ theme: { spacing: { xs: 4, sm: 8, md: 16, lg: 24 } } }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24 }),
}));

const ListenerAndFeedback = () => {
  useGmailOAuthCompletionListener(true);
  return <GmailOAuthCompletionFeedback />;
};

describe('Gmail OAuth completion integration', () => {
  it.each([
    [
      'warm cancellation',
      'vantrack://gmail/complete?result=cancelled',
      false,
      'Authorization cancelled',
    ],
    [
      'warm failure',
      'vantrack://gmail/complete?result=failed&reason=invalid_state',
      false,
      'Authorization failed',
    ],
    [
      'cold cancellation',
      'vantrack://gmail/complete?result=cancelled',
      true,
      'Authorization cancelled',
    ],
  ])('delivers %s through the listener to root feedback', async (_scenario, url, cold, title) => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    let onUrl: ((event: { url: string }) => void) | undefined;
    const listener = jest
      .spyOn(Linking, 'addEventListener')
      .mockImplementation((_type, handler) => {
        onUrl = handler;
        return { remove: jest.fn() } as unknown as ReturnType<typeof Linking.addEventListener>;
      });
    const initialUrl = jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(cold ? url : null);
    // React Native does not expose its URL implementation as a public import.
    // eslint-disable-next-line @react-native/no-deep-imports
    const nativeUrl = require('react-native/Libraries/Blob/URL').URL as typeof URL;
    const originalUrl = global.URL;
    global.URL = nativeUrl;

    const Wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    try {
      const view = await render(<ListenerAndFeedback />, { wrapper: Wrapper });

      if (!cold) {
        await act(async () => {
          onUrl?.({ url });
        });
      }

      await waitFor(() => expect(view.getByText(title)).toBeTruthy());
      await view.unmount();
    } finally {
      global.URL = originalUrl;
      listener.mockRestore();
      initialUrl.mockRestore();
      client.clear();
    }
  });
});
