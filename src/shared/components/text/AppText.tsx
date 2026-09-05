import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '../../theme';
import { typography } from '../../theme/typography';

export type AppTextVariant = keyof typeof typography;

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
}

export const AppText = ({ variant = 'body', style, ...props }: AppTextProps) => {
  const { theme } = useTheme();

  const variantStyle = theme.typography[variant] as TextStyle;

  return <Text {...props} style={[variantStyle, style]} />;
};
