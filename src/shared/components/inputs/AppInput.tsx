import {
  StyleSheet,
  TextInput,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from '../text';

export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
}

export const AppInput = ({
  label,
  error,
  helperText,
  containerStyle,
  inputStyle,
  editable = true,
  accessibilityLabel,
  accessibilityState,
  ...props
}: AppInputProps) => {
  const { theme } = useTheme();

  const isDisabled = !editable;
  const hasError = Boolean(error);

  const styles = StyleSheet.create({
    container: {
      width: '100%',
    },

    label: {
      marginBottom: theme.spacing.xs,
      color: theme.colors.text.primary,
    },

    input: {
      minHeight: theme.dimensions.inputHeight,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderWidth: 1,
      borderRadius: theme.radius.md,
      borderColor: hasError ? theme.colors.status.error : theme.colors.border.default,
      backgroundColor: theme.colors.surface,
      color: theme.colors.text.primary,
      ...theme.typography.body,
    },

    disabled: {
      backgroundColor: theme.colors.background,
      color: theme.colors.disabled,
    },

    helper: {
      marginTop: theme.spacing.xs,
      color: theme.colors.text.secondary,
    },

    error: {
      marginTop: theme.spacing.xs,
      color: theme.colors.status.error,
    },
  });

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
      ) : null}

      <TextInput
        {...props}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{
          ...accessibilityState,
          disabled: isDisabled,
        }}
        editable={editable}
        placeholderTextColor={theme.colors.text.secondary}
        style={[styles.input, isDisabled && styles.disabled, inputStyle]}
      />

      {error ? (
        <AppText variant="caption" accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" style={styles.helper}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
};
