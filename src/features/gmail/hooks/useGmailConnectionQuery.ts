import { useAppQuery } from '../../../shared/hooks/api';
import { gmailApi } from '../api';
import type { GmailConnectionStatus } from '../types';
import { GMAIL_CONNECTION_QUERY_KEY } from './queryKeys';

export const useGmailConnectionQuery = () =>
  useAppQuery<GmailConnectionStatus, typeof GMAIL_CONNECTION_QUERY_KEY>({
    queryKey: GMAIL_CONNECTION_QUERY_KEY,
    queryFn: gmailApi.getConnectionStatus,
    retry: false,
  });
