import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../../../shared/theme';

type ManualTransactionButtonProps = {
  onPress: () => void;
};

export const ManualTransactionButton = ({ onPress }: ManualTransactionButtonProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    button: {
      position: 'absolute',
      right: theme.spacing.sm,
      bottom: theme.spacing.lg,

      width: 72,
      height: 72,

      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,

      alignItems: 'center',
      justifyContent: 'center',

      elevation: 6,
      zIndex: 10,
    },

    icon: {
      ...theme.typography.heading1,
      color: theme.colors.text.inverse,
      fontWeight: '700',
    },
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add transaction"
      accessibilityHint="Create a manual transaction"
      onPress={onPress}
      style={styles.button}
    >
      <Text style={styles.icon}>+</Text>
    </Pressable>
  );
};
