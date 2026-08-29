import type { ApiError } from '../api/errors';
import { type AppError, ErrorType } from './AppError';

/**
 * Maps an API-layer error into an application-level error.
 *
 * FE-009 is responsible for normalizing transport/API errors into
 * ApiError. FE-010 is responsible for assigning the application-level
 * meaning represented by ErrorType.
 *
 * Authentication-related HTTP failures are intentionally represented
 * as AUTHENTICATION errors here. Authentication behavior such as
 * logout,
 * token refresh, session clearing, or navigation is handled by the
 * authentication feature in a future ticket.
 *
 * @param error Normalized API error from the API layer.
 * @returns Application-level error.
 */
export const mapApiError = (error: ApiError): AppError => {
  const statusCode = error.statusCode;

  let type: ErrorType;

  switch (statusCode) {
    /**
     * Authentication boundary.
     *
     * A 401 response means the application must treat the request
     * as an authentication/session-related failure.
     *
     * No authentication action is performed here.
     */
    case 401:
      type = ErrorType.AUTHENTICATION;
      break;

    case 403:
      type = ErrorType.AUTHORIZATION;
      break;

    case 404:
      type = ErrorType.NOT_FOUND;
      break;

    case 409:
      type = ErrorType.CONFLICT;
      break;

    case 422:
      type = ErrorType.VALIDATION;
      break;

    default:
      if (statusCode !== undefined && statusCode >= 500) {
        type = ErrorType.API;
      } else {
        type = ErrorType.API;
      }
      break;
  }

  return {
    type,
    message: error.message,
    ...(error.code !== undefined && { code: error.code }),
    ...(statusCode !== undefined && { statusCode }),
    ...(error.details !== undefined && { details: error.details }),
  };
};
