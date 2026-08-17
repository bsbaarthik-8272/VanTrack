import { colors } from './colors';
import { dimensions } from './dimensions';
import { radius } from './radius';
import { shadows } from './shadows';
import { spacing } from './spacing';
import type { Theme } from './types';
import { typography } from './typography';

/**
 * VanTrack Theme
 *
 * Central source of truth for the application's design tokens.
 */
export const theme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  dimensions,
} satisfies Theme;

export type AppTheme = Theme;
