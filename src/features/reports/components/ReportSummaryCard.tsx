import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

export interface ReportSummaryCardProps {
  period: string;
  transactionCount: number;
  income: number;
  expense: number;
  savings: number;
}

const formatCurrency = (value: number): string => {
  return `₹${value.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`;
};

export const ReportSummaryCard = ({
  period,
  transactionCount,
  income,
  expense,
  savings,
}: ReportSummaryCardProps) => {
  const { theme } = useTheme();

  const metrics = [
    { label: 'Total Income', amount: income, highlighted: true },
    { label: 'Total Expense', amount: expense, highlighted: false },
    { label: 'Net Savings', amount: savings, highlighted: true },
  ];

  const styles = StyleSheet.create({
    container: {
      gap: theme.spacing.sm,
    },

    title: {
      color: theme.colors.text.heading,
      fontWeight: '600',
      fontSize: 18,
      lineHeight: 24,
    },

    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    period: {
      color: theme.colors.text.pageTitle,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 19,
    },

    transactionCount: {
      color: theme.colors.text.pageSubtitle,
      fontWeight: '500',
    },

    metricsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },

    metricCard: {
      minHeight: 84,
      flexBasis: '48%',
      alignItems: 'flex-start',
      padding: theme.spacing.cardInset,
      borderWidth: 1,
      borderRadius: theme.radius.xl,
      gap: theme.spacing.xs,
    },

    regularMetricCard: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border.subtle,
    },

    highlightedMetricCard: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },

    regularLabel: {
      color: theme.colors.text.secondary,
      fontWeight: '500',
      lineHeight: 15,
    },

    highlightedLabel: {
      color: theme.colors.text.inverse,
      opacity: 0.85,
      fontWeight: '500',
      lineHeight: 15,
    },

    regularValue: {
      color: theme.colors.text.heading,
      fontWeight: '700',
      lineHeight: 24,
    },

    highlightedValue: {
      color: theme.colors.text.inverse,
      fontWeight: '700',
      lineHeight: 24,
    },
  });

  return (
    <AppCard
      testID="report-summary-card"
      accessibilityLabel={`Report summary for ${period}. ${transactionCount} transactions. Income ${formatCurrency(
        income,
      )}. Expense ${formatCurrency(expense)}. Savings ${formatCurrency(savings)}.`}
    >
      <View style={styles.container}>
        <AppText variant="pageSubtitle" accessibilityRole="header" style={styles.title}>
          Report Summary
        </AppText>

        <View style={styles.header}>
          <AppText variant="bodyMedium" style={styles.period}>
            {period}
          </AppText>

          <AppText variant="caption" style={styles.transactionCount}>
            {transactionCount} transactions
          </AppText>
        </View>

        <View style={styles.metricsGrid}>
          {metrics.map(({ label, amount, highlighted }) => (
            <View
              key={label}
              style={[
                styles.metricCard,
                highlighted ? styles.highlightedMetricCard : styles.regularMetricCard,
              ]}
            >
              <AppText
                variant="caption"
                style={highlighted ? styles.highlightedLabel : styles.regularLabel}
              >
                {label}
              </AppText>

              <AppText
                variant="heading3"
                style={highlighted ? styles.highlightedValue : styles.regularValue}
              >
                {formatCurrency(amount)}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </AppCard>
  );
};
