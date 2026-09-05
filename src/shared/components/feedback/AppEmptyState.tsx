import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from '../text';

export interface AppEmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const AppEmptyState = ({
  icon,
  title,
  description,
  action,
  style,
  testID,
}: AppEmptyStateProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.lg,
    },

    title: {
      color: theme.colors.text.heading,
      textAlign: 'center',
    },

    icon: {
      marginBottom: theme.spacing.md,
      alignItems: 'center',
    },

    description: {
      marginTop: theme.spacing.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },

    action: {
      marginTop: theme.spacing.lg,
    },
  });

  return (
    <View testID={testID} style={[styles.container, style]}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}

      <AppText variant="heading3" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>

      {description ? (
        <AppText variant="bodySmall" accessibilityRole="text" style={styles.description}>
          {description}
        </AppText>
      ) : null}

      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
};
