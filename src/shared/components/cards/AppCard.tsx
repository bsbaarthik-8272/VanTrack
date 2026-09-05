import { type StyleProp, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';

import { type AppTheme, useTheme } from '../../theme';

export type AppCardPadding = keyof AppTheme['spacing'];

export interface AppCardProps extends ViewProps {
  style?: StyleProp<ViewStyle>;
  elevation?: 'none' | 'sm' | 'md' | 'lg';
  padding?: AppCardPadding;
}

export const AppCard = ({
  children,
  style,
  elevation = 'sm',
  padding = 'md',
  ...props
}: AppCardProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    base: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      padding: theme.spacing[padding],
    },
  });

  return (
    <View {...props} style={[styles.base, theme.shadows[elevation], style]}>
      {children}
    </View>
  );
};
