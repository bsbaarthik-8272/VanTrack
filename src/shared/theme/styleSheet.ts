import { StyleSheet } from 'react-native';

import { theme } from './index';

export const themedStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },

  card: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.sm,
  },

  title: {
    ...theme.typography.heading2,
    color: theme.colors.text.primary,
  },

  body: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
  },
});
