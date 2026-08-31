import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import { refreshToken as refreshTokenApi } from '../api/authApi';
import { authStorage } from '../storage/authStorage';
import { clearAuthenticationSession } from './authSessionManager';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _authRetry?: boolean;
}

/**
 * Holds the currently running refresh operation.
 *
 * Multiple requests that receive 401 while a refresh is already
 * running share this promise instead of starting additional
 * refresh requests.
 */
let refreshPromise: Promise<string | null> | null = null;

const isRetryableRequest = (
  config: InternalAxiosRequestConfig,
): config is RetryableRequestConfig => {
  return config !== undefined;
};

const performTokenRefresh = async (): Promise<string | null> => {
  const session = authStorage.getSession();

  if (!session?.refreshToken) {
    clearAuthenticationSession();

    return null;
  }

  try {
    const refreshResponse = await refreshTokenApi({
      refreshToken: session.refreshToken,
    });

    authStorage.saveSession(refreshResponse);

    return refreshResponse.accessToken;
  } catch {
    clearAuthenticationSession();

    return null;
  }
};

export const refreshAccessToken = async (): Promise<string | null> => {
  if (!refreshPromise) {
    refreshPromise = performTokenRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

export const retryWithRefreshedToken = async (error: AxiosError): Promise<AxiosResponse | null> => {
  const originalRequest = error.config;

  if (!originalRequest || !isRetryableRequest(originalRequest)) {
    return null;
  }

  if (originalRequest._authRetry) {
    return null;
  }

  if (error.response?.status !== 401) {
    return null;
  }

  if (
    originalRequest.url?.includes('/api/v1/auth/login') ||
    originalRequest.url?.includes('/api/v1/auth/refresh') ||
    originalRequest.url?.includes('/api/v1/auth/logout')
  ) {
    return null;
  }

  originalRequest._authRetry = true;

  const newAccessToken = await refreshAccessToken();

  if (!newAccessToken) {
    return null;
  }

  originalRequest.headers.set('Authorization', `Bearer ${newAccessToken}`);

  return axios(originalRequest);
};
