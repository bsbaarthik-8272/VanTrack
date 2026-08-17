import { colors } from '../colors';
import { dimensions } from '../dimensions';
import { radius } from '../radius';
import { shadows } from '../shadows';
import { spacing } from '../spacing';
import type { Theme } from '../types';
import { typography } from '../typography';

/**
 * VanTrack Light Theme
 *
 * The approved VanTrack design currently uses the light theme.
 */
export const lightTheme = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  dimensions,
} satisfies Theme;

export type LightTheme = typeof lightTheme;
