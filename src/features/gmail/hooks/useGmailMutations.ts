import { useQueryClient } from '@tanstack/react-query';
import { Linking } from 'react-native';

import { useAppMutation } from '../../../shared/hooks/api';
import { ANALYTICS_QUERY_KEYS } from '../../analytics/hooks/queryKeys';
import { gmailApi } from '../api';
import type { GmailImportResponse } from '../types';
import { GMAIL_CONNECTION_QUERY_KEY } from './queryKeys';

const invalidateConnectionStatus = (queryClient: ReturnType<typeof useQueryClient>) =>
  queryClient.invalidateQueries({ queryKey: GMAIL_CONNECTION_QUERY_KEY });

/** Opens only the opaque HTTPS URL returned by the authenticated backend. */
export const useGmailAuthorizationMutation = () =>
  useAppMutation<void, void>({
    mutationFn: async () => {
      const { authorizationUrl } = await gmailApi.getAuthorizationUrl();

      await Linking.openURL(authorizationUrl);
    },
  });

export const useGmailImportMutation = () => {
  const queryClient = useQueryClient();

  return useAppMutation<GmailImportResponse, void>({
    mutationFn: gmailApi.importEmails,
    onSuccess: () => {
      // A confirmed import must not wait on a separate refresh before the UI
      // can show its actual result. Each query retains its own error state.
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['transactions'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ANALYTICS_QUERY_KEYS.all }),
        invalidateConnectionStatus(queryClient),
      ]).catch(() => undefined);
    },
  });
};

export const useGmailDisconnectMutation = () => {
  const queryClient = useQueryClient();

  return useAppMutation<void, void>({
    mutationFn: gmailApi.disconnect,
    onSuccess: async () => {
      await invalidateConnectionStatus(queryClient);
    },
  });
};
