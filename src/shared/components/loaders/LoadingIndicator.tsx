import { ActivityIndicator, type ActivityIndicatorProps } from 'react-native';

import { useTheme } from '../../theme';

export interface LoadingIndicatorProps extends ActivityIndicatorProps {
  color?: string;
}

export const LoadingIndicator = ({
  color,
  accessibilityLabel = 'Loading',
  accessibilityRole = 'progressbar',
  ...props
}: LoadingIndicatorProps) => {
  const { theme } = useTheme();

  return (
    <ActivityIndicator
      {...props}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      color={color ?? theme.colors.primary}
    />
  );
};
