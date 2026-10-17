import { StyleSheet } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type FinancialMetricCardProps = {
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'error';
};

export const FinancialMetricCard = ({
  label,
  value,
  tone = 'default',
}: FinancialMetricCardProps) => {
  const { theme } = useTheme();
  const valueColor =
    tone === 'success'
      ? theme.colors.status.success
      : tone === 'error'
        ? theme.colors.status.error
        : theme.colors.text.heading;

  const styles = StyleSheet.create({
    card: {
      height: 86,
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.surfaceSubtle,
      borderColor: theme.colors.border.strong,
      borderRadius: theme.radius.card,
      elevation: 0,
    },
    label: {
      color: theme.colors.text.secondary,
    },
    value: {
      color: valueColor,
    },
  });

  return (
    <AppCard
      accessible
      accessibilityLabel={`${label}: ${value}`}
      elevation="none"
      style={styles.card}
    >
      <AppText variant="pageSubtitle" style={styles.label}>
        {label}
      </AppText>
      <AppText variant="heading4" style={styles.value}>
        {value}
      </AppText>
    </AppCard>
  );
};
