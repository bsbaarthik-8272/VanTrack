import { dimensions } from '../dimensions';
import { radius } from '../radius';
import { shadows } from '../shadows';
import { spacing } from '../spacing';
import type { Theme } from '../types';
import { typography } from '../typography';

/**
 * VanTrack Dark Theme
 *
 * Provides the architecture required for future dark-mode support.
 */
export const darkTheme = {
  colors: {
    primary: '#2563EB',
    secondary: '#94A3B8',

    background: '#0F172A',
    backgroundSubtle: '#111C31',
    surface: '#1E293B',
    surfaceSubtle: '#172033',
    surfaceMuted: '#334155',
    text: {
      primary: '#F8FAFC',
      secondary: '#CBD5E1',
      heading: '#F8FAFC',
      pageTitle: '#F8FAFC',
      pageSubtitle: '#CBD5E1',
      inverse: '#0F172A',
    },

    google: {
      red: '#D94049',
      yellow: '#FDB700',
      green: '#27AE60',
      blue: '#4285F4',
    },

    border: {
      default: '#334155',
      subtle: '#475569',
      strong: '#64748B',
    },

    status: {
      success: '#22C55E',
      successSurface: '#14532D',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#60A5FA',
      infoSurface: '#1E3A8A',
    },

    disabled: '#64748B',

    overlay: 'rgba(0, 0, 0, 0.6)',
  },

  typography,
  spacing,
  radius,
  shadows,
  dimensions,
} satisfies Theme;

export type DarkTheme = typeof darkTheme;
