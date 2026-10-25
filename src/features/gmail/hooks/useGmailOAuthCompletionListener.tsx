import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { gmailApi } from '../api';
import type { GmailOAuthCompletion } from '../types';
import { parseGmailOAuthCompletionUrl } from './gmailOAuthCompletion';
import { GMAIL_CONNECTION_QUERY_KEY, GMAIL_OAUTH_COMPLETION_QUERY_KEY } from './queryKeys';

/**
 * Reconciles server-owned Gmail state after an OAuth completion link and after
 * the authenticated app returns to the foreground. Only allowlisted parsed
 * completion metadata is retained; raw OAuth callback URLs are never stored.
 */
export const useGmailOAuthCompletionListener = (isAuthenticated: boolean): void => {
  const queryClient = useQueryClient();
  const pendingCompletion = useRef<GmailOAuthCompletion | null>(null);
  const [completionVersion, setCompletionVersion] = useState(0);

  useEffect(() => {
    const captureCompletion = (url: string) => {
      const completion = parseGmailOAuthCompletionUrl(url);

      if (completion) {
        pendingCompletion.current = completion;
        queryClient.setQueryData(GMAIL_OAUTH_COMPLETION_QUERY_KEY, completion);
        setCompletionVersion((version) => version + 1);
      }
    };

    const subscription = Linking.addEventListener('url', ({ url }) => {
      captureCompletion(url);
    });

    Linking.getInitialURL().then((url) => {
      if (url) {
        captureCompletion(url);
      }
    });

    return () => subscription.remove();
  }, [queryClient]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const refreshConnectionStatus = async () => {
      await queryClient.invalidateQueries({
        queryKey: GMAIL_CONNECTION_QUERY_KEY,
        refetchType: 'none',
      });

      try {
        await queryClient.fetchQuery({
          queryKey: GMAIL_CONNECTION_QUERY_KEY,
          queryFn: gmailApi.getConnectionStatus,
          retry: false,
          staleTime: 0,
        });
      } catch {
        // The Gmail UI exposes the normalized retryable status error.
      }
    };

    pendingCompletion.current = null;
    refreshConnectionStatus();

    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') refreshConnectionStatus();
    });

    return () => appStateSubscription.remove();
  }, [completionVersion, isAuthenticated, queryClient]);
};
