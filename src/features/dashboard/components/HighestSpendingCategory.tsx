import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { DashboardResponse } from '../types';

type HighestSpendingCategoryProps = {
  dashboard?: DashboardResponse;
  currency?: string;
};

const formatCurrency = (value: number, currency?: string): string => {
  if (!currency) {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }
};

export const HighestSpendingCategory = ({ dashboard, currency }: HighestSpendingCategoryProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      padding: theme.spacing.md,
      gap: theme.spacing.sm + theme.spacing.xs / 2,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.surface,
    },

    title: {
      ...theme.typography.bodySmall,
      fontWeight: '600',
      color: theme.colors.text.heading,
    },

    category: {
      ...theme.typography.heading2,
      color: theme.colors.primary,
    },

    amount: {
      ...theme.typography.bodyMedium,
      fontWeight: '600',
      color: theme.colors.text.heading,
    },
  });

  const category = dashboard?.highestSpendingCategory || '—';
  const amount = dashboard?.highestCategoryExpense ?? 0;

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`Highest spending category ${category}. ${formatCurrency(
        amount,
        currency,
      )}`}
    >
      <AppText style={styles.title}>Highest Spending Category</AppText>

      <AppText style={styles.category} numberOfLines={1}>
        {category}
      </AppText>

      <AppText style={styles.amount}>{formatCurrency(amount, currency)}</AppText>
    </View>
  );
};
