import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from '../text';

export type AppFeedbackVariant = 'success' | 'warning' | 'error' | 'info';

export interface AppFeedbackProps {
  variant?: AppFeedbackVariant;
  title?: string;
  message: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const AppFeedback = ({
  variant = 'info',
  title,
  message,
  style,
  testID,
}: AppFeedbackProps) => {
  const { theme } = useTheme();

  const statusColor = theme.colors.status[variant];

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      padding: theme.spacing.md,
      borderWidth: 1,
      borderRadius: theme.radius.md,
      borderColor: statusColor,
      backgroundColor: theme.colors.surface,
    },

    title: {
      marginBottom: theme.spacing.xs,
      color: statusColor,
    },

    message: {
      color: theme.colors.text.primary,
    },
  });

  return (
    <View testID={testID} accessibilityRole="alert" style={[styles.container, style]}>
      {title ? (
        <AppText variant="bodyMedium" style={styles.title}>
          {title}
        </AppText>
      ) : null}

      <AppText variant="bodySmall" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
};
