import axios, { type AxiosError, type AxiosResponse } from 'axios';

import { retryWithRefreshedToken } from '../../../features/auth/services';
import type { ApiError } from '../errors';

const getHttpErrorMessage = (statusCode: number): string => {
  switch (statusCode) {
    case 400:
      return 'Bad request.';
    case 401:
      return 'Unauthorized.';
    case 403:
      return 'Forbidden.';
    case 404:
      return 'Resource not found.';
    case 409:
      return 'Conflict.';
    case 422:
      return 'Validation failed.';
    case 500:
      return 'Internal server error.';
    default:
      return 'An unexpected server error occurred.';
  }
};

const normalizeApiError = (error: AxiosError): ApiError => {
  if (!error.response) {
    if (axios.isCancel(error)) {
      return {
        message: 'Request was cancelled.',
        code: 'REQUEST_CANCELLED',
      };
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return {
        message: 'Request timed out.',
        code: 'TIMEOUT',
      };
    }

    return {
      message: 'Network error. Please check your connection.',
      code: 'NETWORK_ERROR',
    };
  }

  const statusCode = error.response.status;
  const responseData = error.response.data;

  if (typeof responseData === 'object' && responseData !== null) {
    const data = responseData as Record<string, unknown>;

    return {
      statusCode,
      message: typeof data.message === 'string' ? data.message : getHttpErrorMessage(statusCode),
      code: typeof data.code === 'string' ? data.code : undefined,
      details: data.details,
    };
  }

  return {
    statusCode,
    message: getHttpErrorMessage(statusCode),
  };
};

export const responseInterceptor = (response: AxiosResponse): AxiosResponse => {
  if (__DEV__) {
    const method = response.config.method?.toUpperCase() ?? 'UNKNOWN';
    const url = response.config.url ?? '';

    // Development-only API response logging.
    // Never log authentication credentials or response bodies.
    // eslint-disable-next-line no-console
    console.log(`[API Response] ${response.status} ${method} ${url}`);
  }

  return response;
};

export const responseErrorInterceptor = async (
  error: AxiosError,
): Promise<AxiosResponse | never> => {
  if (error.response?.status === 401) {
    const retryResponse = await retryWithRefreshedToken(error);

    if (retryResponse) {
      return retryResponse;
    }
  }

  const apiError = normalizeApiError(error);

  if (__DEV__) {
    const method = error.config?.method?.toUpperCase() ?? 'UNKNOWN';
    const url = error.config?.url ?? '';

    // Development-only API error logging.
    // Never log authentication credentials or request headers.
    // eslint-disable-next-line no-console
    console.log(
      `[API Error] ${apiError.statusCode ?? apiError.code ?? 'UNKNOWN'} ${method} ${url}`,
    );
  }

  return Promise.reject(apiError);
};
