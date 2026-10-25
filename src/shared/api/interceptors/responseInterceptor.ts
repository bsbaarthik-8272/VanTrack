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

const getRetryAfterSeconds = (headers: unknown): number | undefined => {
  if (typeof headers !== 'object' || headers === null) return undefined;

  const headersRecord = headers as Record<string, unknown>;
  const retryAfter = headersRecord['retry-after'] ?? headersRecord['Retry-After'];
  const retryAfterValue = Array.isArray(retryAfter) ? retryAfter[0] : retryAfter;
  const retryAfterSeconds =
    typeof retryAfterValue === 'string' || typeof retryAfterValue === 'number'
      ? Number(retryAfterValue)
      : Number.NaN;

  return Number.isInteger(retryAfterSeconds) && retryAfterSeconds > 0
    ? retryAfterSeconds
    : undefined;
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
  const retryAfterSeconds = getRetryAfterSeconds(error.response.headers);

  if (typeof responseData === 'object' && responseData !== null) {
    const data = responseData as Record<string, unknown>;

    const responseDetails = data.details;
    const details =
      retryAfterSeconds === undefined
        ? responseDetails
        : {
            ...(typeof responseDetails === 'object' && responseDetails !== null
              ? responseDetails
              : {}),
            retryAfterSeconds,
          };

    return {
      statusCode,
      message: typeof data.message === 'string' ? data.message : getHttpErrorMessage(statusCode),
      code: typeof data.code === 'string' ? data.code : undefined,
      details,
    };
  }

  return {
    statusCode,
    message: getHttpErrorMessage(statusCode),
    ...(retryAfterSeconds !== undefined && { details: { retryAfterSeconds } }),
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
