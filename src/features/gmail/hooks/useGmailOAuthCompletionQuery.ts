import { useQuery } from '@tanstack/react-query';

import type { GmailOAuthCompletion } from '../types';
import { GMAIL_OAUTH_COMPLETION_QUERY_KEY } from './queryKeys';

/** Holds only sanitized BE-022 completion metadata, never raw callback URLs. */
export const useGmailOAuthCompletionQuery = () =>
  useQuery<GmailOAuthCompletion | null>({
    queryKey: GMAIL_OAUTH_COMPLETION_QUERY_KEY,
    // Completion data is written only by the deep-link listener. This fallback
    // prevents TanStack Query from attempting a fetch without a query function.
    queryFn: async () => null,
    enabled: false,
    initialData: null,
  });
