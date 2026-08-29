import { ErrorType } from './AppError';

/**
 * Safe user-facing messages for application-level errors.
 *
 * These messages intentionally avoid exposing raw backend,
 * Axios, infrastructure, or other technical information.
 */
export const ERROR_MESSAGES: Record<ErrorType, string> = {
  [ErrorType.NETWORK]: 'Unable to connect. Please check your internet connection.',

  [ErrorType.TIMEOUT]: 'The request took too long. Please try again.',

  [ErrorType.API]: 'Something went wrong. Please try again.',

  [ErrorType.AUTHENTICATION]: 'Your session has expired. Please sign in again.',

  [ErrorType.AUTHORIZATION]: "You don't have permission to perform this action.",

  [ErrorType.VALIDATION]: 'Please check the information you entered and try again.',

  [ErrorType.NOT_FOUND]: 'The requested resource could not be found.',

  [ErrorType.CONFLICT]:
    'This action could not be completed because the information already exists or conflicts with existing data.',

  [ErrorType.UNKNOWN]: 'Something went wrong. Please try again.',
};
