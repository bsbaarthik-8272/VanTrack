/**
 * VanTrack Border Radius Tokens
 *
 * Centralized border-radius values for consistent rounded
 * surfaces and components throughout the application.
 *
 * Components and screens should use these tokens instead of
 * repeatedly defining arbitrary border-radius values.
 */

export const radius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  headerButton: 14,
  xl: 16,
  card: 18,
  xxl: 24,
  full: 9999,
} as const;

export type Radius = typeof radius;
