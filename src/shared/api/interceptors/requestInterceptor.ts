import type { InternalAxiosRequestConfig } from 'axios';

export const requestInterceptor = (
  requestConfig: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig => {
  // Authentication credentials will be attached here in a future ticket.

  if (__DEV__) {
    const method = requestConfig.method?.toUpperCase() ?? 'UNKNOWN';
    const url = requestConfig.url ?? '';

    // Development-only API request logging.
    // eslint-disable-next-line no-console
    console.log(`[API Request] ${method} ${url}`);
  }

  return requestConfig;
};
