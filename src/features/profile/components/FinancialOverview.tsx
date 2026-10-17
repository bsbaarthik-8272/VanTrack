import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils';
import type { FinancialOverviewData } from '../utils';
import { FinancialMetricCard } from './FinancialMetricCard';

type FinancialOverviewProps = {
  data: FinancialOverviewData;
  currency?: string;
  isLoading: boolean;
  isError: boolean;
};

const formatMetric = (amount: number | null, currency?: string): string => {
  if (amount === null) {
    return 'Not available';
  }

  return `${amount < 0 ? '-' : ''}${formatCurrency(amount, currency)}`;
};

export const FinancialOverview = ({
  data,
  currency,
  isLoading,
  isError,
}: FinancialOverviewProps) => {
  const { theme } = useTheme();
  const remainingTone = data.remaining !== null && data.remaining < 0 ? 'error' : 'success';
  const unavailable = isError ? 'Unavailable' : isLoading ? 'Loading…' : 'Not available';

  const styles = StyleSheet.create({
    card: {
      height: 377,
      gap: theme.radius.card,
      padding: theme.spacing.sectionInset,
      borderRadius: theme.radius.xxl,
      ...theme.shadows.header,
    },
    title: {
      color: theme.colors.text.heading,
    },
    metrics: {
      gap: theme.spacing.cardInset,
    },
  });

  const resolveValue = (amount: number | null) =>
    amount === null && (isLoading || isError) ? unavailable : formatMetric(amount, currency);

  return (
    <AppCard style={styles.card}>
      <AppText accessibilityRole="header" variant="heading2" style={styles.title}>
        Financial Overview
      </AppText>
      <View style={styles.metrics}>
        <FinancialMetricCard label="Monthly Budget" value={resolveValue(data.monthlyBudget)} />
        <FinancialMetricCard label="Spent" value={resolveValue(data.spent)} />
        <FinancialMetricCard
          label="Remaining"
          tone={remainingTone}
          value={resolveValue(data.remaining)}
        />
      </View>
    </AppCard>
  );
};
