import type { AppError } from './AppError';
import { ERROR_MESSAGES } from './errorMessages';

/**
 * Represents the safe information that can be presented to a user.
 *
 * This type intentionally does not expose technical error details,
 * backend messages, status codes, or error codes.
 */
export interface UserFacingError {
  message: string;
}

/**
 * Converts an application error into a safe user-facing error.
 *
 * The original AppError is deliberately not exposed through the
 * returned object. The user-facing message is selected only from
 * the centralized ErrorType to message mapping.
 *
 * @param error Normalized application-level error.
 * @returns Safe user-facing error information.
 */
export const toUserFacingError = (error: AppError): UserFacingError => ({
  message: ERROR_MESSAGES[error.type],
});
