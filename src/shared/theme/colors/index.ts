/**
 * VanTrack Color Tokens
 *
 * Centralized semantic color definitions for the application.
 *
 * Do not use raw design colors directly inside screens/components.
 * Components should consume semantic tokens from this module.
 */

export const colors = {
  /**
   * Primary brand/action colors.
   *
   * The VanTrack designs consistently use #2563EB
   * for primary actions, active states and primary accents.
   */
  primary: '#2563EB',

  /**
   * Secondary brand/accent color.
   *
   * Kept separate from primary so the design system can evolve
   * without changing component-level styling decisions.
   */
  secondary: '#64748B',

  /**
   * Main application background.
   */
  background: '#F5F7FB',

  /**
   * Screen surface used by the current Profile design frame.
   */
  backgroundSubtle: '#F7F8FC',

  /**
   * Surface colors used for cards, containers and elevated content.
   */
  surface: '#FFFFFF',

  /**
   * Light inset surface used by grouped content such as financial metrics.
   */
  surfaceSubtle: '#F8FAFC',

  /**
   * Muted surface used for secondary UI elements such as avatars.
   */
  surfaceMuted: '#E6EDF9',

  /**
   * Text colors.
   */
  text: {
    primary: '#1E293B',
    secondary: '#64748B',
    heading: '#17203A',

    pageTitle: '#11192C',
    pageSubtitle: '#66758D',

    inverse: '#FFFFFF',
  },

  /**
   * Google sign-in mark colors.
   */
  google: {
    red: '#D94049',
    yellow: '#FDB700',
    green: '#27AE60',
    blue: '#4285F4',
  },

  /**
   * Border and divider colors.
   */
  border: {
    default: '#EDF2F7',
    subtle: '#E8EDF5',
    strong: '#E2E8F0',
  },

  /**
   * Semantic status colors.
   */
  status: {
    success: '#16A34A',
    successSurface: '#DCFCE7',
    warning: '#F59E0B',
    error: '#DC2626',
    info: '#2563EB',
    infoSurface: '#DBEAFE',
  },

  /**
   * Disabled-state color.
   */
  disabled: '#94A3B8',

  /**
   * Overlay color for modal/sheet style surfaces.
   *
   * Kept as an RGBA value because overlays require transparency.
   */
  overlay: 'rgba(15, 23, 42, 0.5)',
} as const;

export type Colors = typeof colors;
