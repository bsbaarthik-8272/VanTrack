import type { ViewStyle } from 'react-native';

/**
 * VanTrack Shadow & Elevation Tokens
 *
 * Centralized cross-platform shadow definitions.
 *
 * Android primarily uses elevation, while iOS uses the
 * shadowColor, shadowOffset, shadowOpacity and shadowRadius
 * properties.
 *
 * Components should consume these tokens instead of defining
 * platform-specific shadow values repeatedly.
 */

export const shadows = {
  none: {
    elevation: 0,
    shadowColor: 'transparent',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0,
    shadowRadius: 0,
  },

  sm: {
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },

  md: {
    elevation: 4,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },

  lg: {
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },

  header: {
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.06,
    shadowRadius: 24,
  },
} satisfies Record<string, ViewStyle>;

export type Shadows = typeof shadows;
