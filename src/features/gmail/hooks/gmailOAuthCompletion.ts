import type { GmailOAuthCompletion, GmailOAuthFailureReason } from '../types';

const COMPLETION_URL = /^vantrack:\/\/gmail\/complete\?([^#]+)$/;
const FAILURE_REASONS: readonly GmailOAuthFailureReason[] = [
  'invalid_state',
  'invalid_callback',
  'authorization_failed',
  'connection_failed',
];

export const parseGmailOAuthCompletionUrl = (url: string): GmailOAuthCompletion | null => {
  try {
    // React Native's URL implementation only parses hosts and paths for HTTP(S)
    // URLs. Match this fixed custom-scheme endpoint without relying on URL.host.
    const match = COMPLETION_URL.exec(url);
    if (!match) return null;

    const parameters: Record<string, string> = {};
    for (const part of match[1].split('&')) {
      const separator = part.indexOf('=');
      if (separator <= 0 || part.indexOf('=', separator + 1) !== -1) return null;
      const key = decodeURIComponent(part.slice(0, separator).replace(/\+/g, ' '));
      const value = decodeURIComponent(part.slice(separator + 1).replace(/\+/g, ' '));
      if ((key !== 'result' && key !== 'reason') || key in parameters) return null;
      parameters[key] = value;
    }

    const result = parameters.result;
    const reason = parameters.reason;
    if (result === 'success' && reason === undefined) return { result };
    if (result === 'cancelled' && reason === undefined) return { result };
    if (
      result === 'failed' &&
      reason !== undefined &&
      FAILURE_REASONS.includes(reason as GmailOAuthFailureReason)
    ) {
      return { result, reason: reason as GmailOAuthFailureReason };
    }
  } catch {
    // External URL input is untrusted and malformed values are ignored.
  }
  return null;
};
