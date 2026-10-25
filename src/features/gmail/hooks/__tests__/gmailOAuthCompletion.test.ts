import { parseGmailOAuthCompletionUrl } from '../gmailOAuthCompletion';

describe('parseGmailOAuthCompletionUrl', () => {
  it.each([
    ['vantrack://gmail/complete?result=success', { result: 'success' }],
    ['vantrack://gmail/complete?result=cancelled', { result: 'cancelled' }],
    [
      'vantrack://gmail/complete?result=failed&reason=authorization_failed',
      { result: 'failed', reason: 'authorization_failed' },
    ],
  ])('accepts allowlisted BE-022 completion links', (url, expected) => {
    expect(parseGmailOAuthCompletionUrl(url)).toEqual(expected);
  });

  it.each([
    'vantrack://gmail/complete?result=success&code=sensitive',
    'vantrack://gmail/complete?result=failed&reason=unknown',
    'vantrack://gmail/complete?result=success&reason=invalid_state',
    'vantrack://other/complete?result=success',
    'https://gmail/complete?result=success',
    'vantrack://gmail/complete?result=cancelled&result=success',
    'vantrack://gmail/complete?result=cancelled#fragment',
    'vantrack://gmail/complete?result=%invalid',
  ])('rejects untrusted or malformed external URLs', (url) => {
    expect(parseGmailOAuthCompletionUrl(url)).toBeNull();
  });

  it('accepts custom-scheme callbacks with React Native’s URL implementation', () => {
    // React Native does not expose its URL implementation as a public import.
    // eslint-disable-next-line @react-native/no-deep-imports
    const nativeUrl = require('react-native/Libraries/Blob/URL').URL as typeof URL;
    const originalUrl = global.URL;

    try {
      global.URL = nativeUrl;
      expect(new URL('vantrack://gmail/complete?result=cancelled').host).toBe('');
      expect(parseGmailOAuthCompletionUrl('vantrack://gmail/complete?result=cancelled')).toEqual({
        result: 'cancelled',
      });
    } finally {
      global.URL = originalUrl;
    }
  });
});
