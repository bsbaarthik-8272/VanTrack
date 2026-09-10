import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../../theme';
import { LoadingIndicator } from '../loaders';
import { AppText } from '../text';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger';

export interface AppButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  children: React.ReactNode;
  variant?: AppButtonVariant;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const AppButton = ({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityState,
  onPress,
  ...props
}: AppButtonProps) => {
  const { theme } = useTheme();

  const isDisabled = disabled || loading;
  const resolvedAccessibilityLabel =
    accessibilityLabel ?? (typeof children === 'string' ? children : undefined);

  const backgroundColor = (() => {
    switch (variant) {
      case 'secondary':
        return theme.colors.secondary;
      case 'danger':
        return theme.colors.status.error;
      case 'outline':
      case 'text':
        return 'transparent';
      case 'primary':
      default:
        return theme.colors.primary;
    }
  })();

  const borderColor = variant === 'outline' ? theme.colors.primary : 'transparent';

  const textColor =
    variant === 'outline' || variant === 'text' ? theme.colors.primary : theme.colors.text.inverse;

  const indicatorColor =
    variant === 'outline' || variant === 'text' ? theme.colors.primary : theme.colors.text.inverse;

  const styles = StyleSheet.create({
    base: {
      minHeight: theme.dimensions.buttonHeight,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderWidth: 1,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },

    text: {
      borderWidth: 0,
      paddingHorizontal: theme.spacing.sm,
    },
  });

  return (
    <Pressable
      {...props}
      accessibilityLabel={resolvedAccessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{
        ...accessibilityState,
        disabled: isDisabled,
        busy: loading,
      }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          opacity: isDisabled ? 0.6 : pressed ? 0.8 : 1,
        },
        variant === 'text' && styles.text,
        style,
      ]}
    >
      {loading ? (
        <LoadingIndicator color={indicatorColor} />
      ) : typeof children === 'string' ? (
        <AppText
          variant="button"
          style={[
            {
              color: textColor,
            },
            textStyle,
          ]}
        >
          {children}
        </AppText>
      ) : (
        children
      )}
    </Pressable>
  );
};
