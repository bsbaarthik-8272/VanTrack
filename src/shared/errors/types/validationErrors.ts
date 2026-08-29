/**
 * Represents field-level validation errors returned by the backend.
 *
 * The keys represent field names and the values represent safe,
 * field-specific validation messages.
 */
export type ValidationFieldErrors = Record<string, string>;

/**
 * Represents the supported structured details for an application
 * validation error.
 *
 * Validation details are intentionally kept separate from AppError
 * so the generic AppError model can continue to support arbitrary
 * diagnostic information.
 */
export interface ValidationErrorDetails {
  fieldErrors: ValidationFieldErrors;
}
