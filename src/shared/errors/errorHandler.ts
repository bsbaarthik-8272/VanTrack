import type { ApiError } from '../api/errors';
import { type AppError, ErrorType } from './AppError';
import { mapApiError } from './errorMapper';
import { toUserFacingError, type UserFacingError } from './errorPresentation';

/**
 * Result produced by the centralized application error handler.
 *
 * `error` contains normalized technical/application information.
 * `userFacing` contains only safe information intended for UI usage.
 */
export interface HandledError {
  error: AppError;
  userFacing: UserFacingError;
}

/**
 * Determines whether a value is already an AppError.
 */
const isAppError = (error: unknown): error is AppError => {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const candidate = error as Partial<AppError>;

  return typeof candidate.type === 'string' && typeof candidate.message === 'string';
};

/**
 * Determines whether a value matches the FE-009 ApiError structure.
 */
const isApiError = (error: unknown): error is ApiError => {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const candidate = error as Partial<ApiError>;

  return typeof candidate.message === 'string';
};

/**
 * Creates an application-level error for an unexpected unknown error.
 *
 * The original unknown value is intentionally not copied into the
 * returned AppError so that arbitrary technical or sensitive data
 * cannot accidentally become part of the normalized error.
 */
const createUnknownError = (): AppError => ({
  type: ErrorType.UNKNOWN,
  message: 'An unexpected application error occurred.',
});

/**
 * Handles an application error from any supported application boundary.
 *
 * The expected flow is:
 *
 * AppError
 *     ↓
 * use directly
 *
 * ApiError
 *     ↓
 * mapApiError()
 *     ↓
 * AppError
 *
 * Unknown error
 *     ↓
 * UNKNOWN AppError
 *
 * All paths then produce a safe user-facing representation.
 *
 * @param error Error received by the application.
 * @returns Normalized application error and safe user-facing information.
 */
export const handleAppError = (error: unknown): HandledError => {
  let appError: AppError;

  if (isAppError(error)) {
    appError = error;
  } else if (isApiError(error)) {
    appError = mapApiError(error);
  } else {
    appError = createUnknownError();
  }

  return {
    error: appError,
    userFacing: toUserFacingError(appError),
  };
};
