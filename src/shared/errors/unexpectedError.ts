/**
 * Handles unexpected JavaScript/runtime errors.
 *
 * This module is intentionally independent of:
 * - Axios
 * - TanStack Query
 * - Redux
 * - Navigation
 * - UI components
 *
 * Unexpected JavaScript errors are handled separately from
 * expected application/API errors represented by AppError.
 */

/**
 * Converts an unknown thrown value into a JavaScript Error.
 *
 * JavaScript allows anything to be thrown:
 *
 * throw new Error('Something failed');
 * throw 'Something failed';
 * throw { message: 'Something failed' };
 *
 * This helper guarantees that the rest of the error infrastructure
 * receives a predictable Error instance.
 */
export const normalizeUnexpectedError = (error: unknown): Error => {
  if (error instanceof Error) {
    return error;
  }

  if (typeof error === 'string') {
    return new Error(error);
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return new Error(error.message);
  }

  return new Error('An unexpected application error occurred.');
};

/**
 * Handles an unexpected JavaScript/runtime error.
 *
 * In development, diagnostic information is logged so developers
 * can investigate the problem.
 *
 * In production, no technical error details are exposed to users.
 *
 * A future error-reporting service can be integrated here without
 * changing the Error Boundary or application architecture.
 */
export const handleUnexpectedError = (error: unknown): void => {
  const normalizedError = normalizeUnexpectedError(error);

  if (__DEV__) {
    console.error('[Unexpected Application Error]', normalizedError);
  }

  /**
   * Future monitoring integration can be added here.
   *
   * Example:
   *
   * errorReporter.captureException(normalizedError);
   *
   * No monitoring service is intentionally installed as part
   * of FE-010.
   */
};
