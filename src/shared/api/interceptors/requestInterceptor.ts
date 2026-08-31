import type { InternalAxiosRequestConfig } from 'axios';

import { authStorage } from '../../../features/auth/storage';

export const requestInterceptor = (
  requestConfig: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig => {
  const session = authStorage.getSession();

  if (session?.accessToken) {
    requestConfig.headers.set('Authorization', `${session.tokenType} ${session.accessToken}`);
  }

  if (__DEV__) {
    const method = requestConfig.method?.toUpperCase() ?? 'UNKNOWN';
    const url = requestConfig.url ?? '';

    // Development-only API request logging.
    // Never log authentication credentials or request headers.
    // eslint-disable-next-line no-console
    console.log(`[API Request] ${method} ${url}`);
  }

  return requestConfig;
};
