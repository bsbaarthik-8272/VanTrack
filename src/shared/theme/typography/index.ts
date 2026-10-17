import type { TextStyle } from 'react-native';

export const typography = {
  display: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  },

  pageTitle: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 39,
  },

  pageSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
  },

  heading1: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },

  heading2: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  },

  heading3: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },

  heading4: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
  },

  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },

  bodyMedium: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },

  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },

  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },

  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },

  label: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },

  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
} satisfies Record<string, TextStyle>;

export type Typography = typeof typography;
