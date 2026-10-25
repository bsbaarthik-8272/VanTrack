import { type AxiosError, AxiosHeaders } from 'axios';

import { responseErrorInterceptor } from '../responseInterceptor';

jest.mock('../../../../features/auth/services', () => ({
  retryWithRefreshedToken: jest.fn(),
}));

describe('responseErrorInterceptor', () => {
  it('preserves a numeric Retry-After header as safe retry metadata', async () => {
    const error = {
      config: { method: 'post', url: '/api/v1/gmail/import', headers: new AxiosHeaders() },
      isAxiosError: true,
      message: 'Request failed with status code 429',
      name: 'AxiosError',
      response: {
        status: 429,
        statusText: 'Too Many Requests',
        config: { headers: new AxiosHeaders() },
        data: {
          status: 429,
          message: 'Gmail is temporarily rate limited. Please retry later.',
          code: 'GMAIL_RATE_LIMITED',
        },
        headers: { 'retry-after': '60' },
      },
      toJSON: () => ({}),
    } as AxiosError;

    await expect(responseErrorInterceptor(error)).rejects.toEqual({
      statusCode: 429,
      message: 'Gmail is temporarily rate limited. Please retry later.',
      code: 'GMAIL_RATE_LIMITED',
      details: { retryAfterSeconds: 60 },
    });
  });

  it('does not invent retry metadata when the header is absent or malformed', async () => {
    const error = {
      config: { method: 'post', url: '/api/v1/gmail/import', headers: new AxiosHeaders() },
      isAxiosError: true,
      message: 'Request failed with status code 429',
      name: 'AxiosError',
      response: {
        status: 429,
        statusText: 'Too Many Requests',
        config: { headers: new AxiosHeaders() },
        data: {
          status: 429,
          message: 'Gmail is temporarily rate limited. Please retry later.',
          code: 'GMAIL_RATE_LIMITED',
        },
        headers: { 'retry-after': 'not-a-duration' },
      },
      toJSON: () => ({}),
    } as AxiosError;

    await expect(responseErrorInterceptor(error)).rejects.toEqual({
      statusCode: 429,
      message: 'Gmail is temporarily rate limited. Please retry later.',
      code: 'GMAIL_RATE_LIMITED',
      details: undefined,
    });
  });
});
