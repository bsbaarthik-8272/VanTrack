/**
 * Application-level error categories.
 *
 * These categories represent how the application understands
 * an error, rather than the underlying technical implementation.
 */
export enum ErrorType {
  NETWORK = 'NETWORK',
  TIMEOUT = 'TIMEOUT',
  API = 'API',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  VALIDATION = 'VALIDATION',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Represents a normalized application-level error.
 *
 * AppError is intentionally independent of Axios, HTTP clients,
 * navigation, Redux, or UI components.
 */
export interface AppError {
  /**
   * Application-level error category.
   */
  type: ErrorType;

  /**
   * Safe, human-readable message associated with the error.
   *
   * User-facing message mapping will be handled separately.
   */
  message: string;

  /**
   * Optional application/backend error code.
   */
  code?: string;

  /**
   * Optional HTTP status code associated with the error.
   */
  statusCode?: number;

  /**
   * Optional structured error information.
   *
   * This can later represent field-level validation errors,
   * backend metadata, or other non-sensitive diagnostic details.
   */
  details?: unknown;
}
