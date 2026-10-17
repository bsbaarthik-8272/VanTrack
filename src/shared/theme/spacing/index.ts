/**
 * VanTrack Spacing Tokens
 *
 * Centralized spacing scale for consistent layout spacing
 * throughout the application.
 *
 * Components and screens should use these tokens instead of
 * repeatedly defining arbitrary spacing values.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  cardInset: 14,
  md: 16,
  sectionGap: 20,
  sectionInset: 22,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export type Spacing = typeof spacing;
