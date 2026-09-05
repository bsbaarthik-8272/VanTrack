import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import type { UserFacingError } from '../../errors';
import { useTheme } from '../../theme';
import { AppText } from '../text';

export interface AppErrorStateProps {
  error: UserFacingError;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
  style?: ViewStyle;
}

export const AppErrorState = ({
  error,
  title = 'Something went wrong',
  onRetry,
  retryLabel = 'Try Again',
  style,
}: AppErrorStateProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.lg,
    },

    title: {
      textAlign: 'center',
      marginBottom: theme.spacing.sm,
    },

    message: {
      textAlign: 'center',
      marginBottom: theme.spacing.md,
    },

    retryButton: {
      minHeight: theme.dimensions.buttonHeight,
      paddingHorizontal: theme.spacing.md + theme.spacing.xs,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },

    retryLabel: {
      textAlign: 'center',
    },
  });

  return (
    <View style={[styles.container, style]}>
      <AppText
        variant="heading2"
        accessibilityRole="header"
        style={[
          styles.title,
          {
            color: theme.colors.text.heading,
          },
        ]}
      >
        {title}
      </AppText>

      <AppText
        variant="body"
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[
          styles.message,
          {
            color: theme.colors.text.secondary,
          },
        ]}
      >
        {error.message}
      </AppText>

      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          onPress={onRetry}
          style={({ pressed }) => [
            styles.retryButton,
            {
              backgroundColor: theme.colors.primary,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <AppText
            variant="button"
            style={[
              styles.retryLabel,
              {
                color: theme.colors.text.inverse,
              },
            ]}
          >
            {retryLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
};
