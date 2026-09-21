import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { DashboardResponse, MonthlyComparisonResponse } from '../types';

type MonthlyOverviewProps = {
  dashboard?: DashboardResponse;
  comparison?: MonthlyComparisonResponse;
  currency?: string;
};

const formatCurrency = (value: number, currency?: string): string => {
  if (!currency) {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
};

const getChangeIndicator = (value: number): string => {
  if (value > 0) {
    return '↑';
  }

  if (value < 0) {
    return '↓';
  }

  return '→';
};

type ComparisonPillProps = {
  label: string;
  value: number;
};

const ComparisonPill = ({ label, value }: ComparisonPillProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 4,
      paddingVertical: theme.spacing.sm - theme.spacing.xs / 2,
      paddingHorizontal: 8,
      borderRadius: theme.radius.full,
      backgroundColor: 'rgba(255, 255, 255, 0.14)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.16)',
    },

    indicator: {
      ...theme.typography.caption,
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.text.inverse,
    },

    text: {
      ...theme.typography.caption,
      fontSize: 11,
      fontWeight: '600',
      color: theme.colors.text.inverse,
    },
  });

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${label} ${
        value > 0 ? 'increased' : value < 0 ? 'decreased' : 'unchanged'
      } by ${Math.abs(value)} percent`}
    >
      <AppText style={styles.indicator}>{getChangeIndicator(value)}</AppText>

      <AppText style={styles.text} numberOfLines={1}>
        {label} {value > 0 ? '+' : ''}
        {value}%
      </AppText>
    </View>
  );
};

export const MonthlyOverview = ({ dashboard, comparison, currency }: MonthlyOverviewProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.primary,
    },

    title: {
      ...theme.typography.bodySmall,
      fontWeight: '600',
      color: theme.colors.text.inverse,
    },

    expenseLabel: {
      ...theme.typography.caption,
      fontWeight: '500',
      color: theme.colors.text.inverse,
      opacity: 0.82,
    },

    expenseAmount: {
      ...theme.typography.display,
      color: theme.colors.text.inverse,
    },

    totalsRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },

    totalCard: {
      flex: 1,
      minHeight: theme.dimensions.buttonHeight + theme.spacing.xl,
      paddingVertical: theme.spacing.sm + theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
      gap: theme.spacing.xs,
      borderRadius: theme.radius.xl,
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.12)',
    },

    totalLabel: {
      ...theme.typography.caption,
      fontWeight: '500',
      color: theme.colors.text.inverse,
      opacity: 0.86,
    },

    totalValue: {
      ...theme.typography.heading3,
      color: theme.colors.text.inverse,
    },

    comparisonLabel: {
      ...theme.typography.caption,
      fontWeight: '500',
      color: theme.colors.text.inverse,
      opacity: 0.9,
    },

    comparisonRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
  });

  const monthlyExpense = dashboard?.monthlyExpense ?? 0;

  const monthlyIncome = dashboard?.monthlyIncome ?? 0;

  const monthlySavings = dashboard?.monthlySavings ?? 0;

  /*
   * Comparison values come from:
   * GET /api/v1/dashboard/comparison
   */
  const incomeChange = comparison?.incomeChangePercentage ?? 0;

  const expenseChange = comparison?.expenseChangePercentage ?? 0;

  const savingsChange = comparison?.savingsChangePercentage ?? 0;

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`Monthly overview. Monthly expense ${formatCurrency(
        monthlyExpense,
        currency,
      )}. Income ${formatCurrency(monthlyIncome, currency)}. Savings ${formatCurrency(
        monthlySavings,
        currency,
      )}. Income change ${incomeChange} percent. Expense change ${expenseChange} percent. Savings change ${savingsChange} percent.`}
    >
      <AppText style={styles.title}>Monthly Overview</AppText>

      <AppText style={styles.expenseLabel}>Monthly Expense</AppText>

      <AppText style={styles.expenseAmount}>{formatCurrency(monthlyExpense, currency)}</AppText>

      <View style={styles.totalsRow}>
        <View
          style={styles.totalCard}
          accessible
          accessibilityRole="text"
          accessibilityLabel={`Income ${formatCurrency(monthlyIncome, currency)}`}
        >
          <AppText style={styles.totalLabel}>Income</AppText>

          <AppText style={styles.totalValue}>{formatCurrency(monthlyIncome, currency)}</AppText>
        </View>

        <View
          style={styles.totalCard}
          accessible
          accessibilityRole="text"
          accessibilityLabel={`Savings ${formatCurrency(monthlySavings, currency)}`}
        >
          <AppText style={styles.totalLabel}>Savings</AppText>

          <AppText style={styles.totalValue}>{formatCurrency(monthlySavings, currency)}</AppText>
        </View>
      </View>

      <AppText style={styles.comparisonLabel}>Compared to last month</AppText>

      <View style={styles.comparisonRow}>
        <ComparisonPill label="Income" value={incomeChange} />

        <ComparisonPill label="Expense" value={expenseChange} />

        <ComparisonPill label="Savings" value={savingsChange} />
      </View>
    </View>
  );
};
