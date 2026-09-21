/**
 * VanTrack Dimension Tokens
 *
 * Centralized dimensions for UI elements that have a genuinely
 * shared size throughout the application.
 *
 * Avoid adding dimensions for individual screen-specific elements.
 */

export const dimensions = {
  buttonHeight: 48,
  inputHeight: 48,
  iconSize: 24,
  avatarSize: 40,
  dashboardAvatarSize: 52,
  headerHeight: 56,
  tabBarHeight: 64,
} as const;

export type Dimensions = typeof dimensions;
