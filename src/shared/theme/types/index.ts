import type { Dimensions } from '../dimensions';
import type { Radius } from '../radius';
import type { Shadows } from '../shadows';
import type { Spacing } from '../spacing';
import type { Typography } from '../typography';

export type ThemeColors = {
  primary: string;
  secondary: string;
  background: string;
  backgroundSubtle: string;
  surface: string;
  surfaceSubtle: string;
  surfaceMuted: string;

  text: {
    primary: string;
    secondary: string;
    heading: string;
    pageTitle: string;
    pageSubtitle: string;
    inverse: string;
  };

  google: {
    red: string;
    yellow: string;
    green: string;
    blue: string;
  };

  border: {
    default: string;
    subtle: string;
    strong: string;
  };

  status: {
    success: string;
    successSurface: string;
    warning: string;
    error: string;
    info: string;
    infoSurface: string;
  };

  disabled: string;
  overlay: string;
};

export type Theme = {
  colors: ThemeColors;
  typography: Typography;
  spacing: Spacing;
  radius: Radius;
  shadows: Shadows;
  dimensions: Dimensions;
};
