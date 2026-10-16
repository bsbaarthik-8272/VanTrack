import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';
import type { AnalyticsSummaryResponse } from '../types';

type AnalyticsSummaryCardsProps = {
  summary: AnalyticsSummaryResponse;
};

export const AnalyticsSummaryCards = ({ summary }: AnalyticsSummaryCardsProps) => {
  const { theme } = useTheme();
  const cards = [
    {
      label: 'Income',
      value: formatCurrency(summary.totalIncome),
      color: theme.colors.status.success,
      iconBackground: '#E9FBF0',
      icon: '↑',
      caption: 'Current period',
    },
    {
      label: 'Expenses',
      value: formatCurrency(summary.totalExpense),
      color: theme.colors.status.error,
      iconBackground: '#FDEDED',
      icon: '↓',
      caption: 'Current period',
    },
    {
      label: 'Savings',
      value: formatCurrency(summary.savings),
      color: theme.colors.primary,
      iconBackground: '#EAF0FE',
      icon: '▣',
      caption: 'Current period',
    },
    {
      label: 'Transactions',
      value: String(summary.transactionCount),
      color: theme.colors.secondary,
      iconBackground: '#F1F4F9',
      icon: '↔',
      caption: 'This period',
    },
  ];

  const styles = StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    card: {
      flexBasis: '48%',
      flexGrow: 1,
      minHeight: 164,
      padding: 20,
      gap: 14,
      borderRadius: 20,
      borderWidth: 0,
      ...theme.shadows.header,
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: theme.radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    icon: { fontSize: 22, fontWeight: '700' },
    content: { gap: 6 },
    label: { color: theme.colors.text.secondary, fontSize: 13, lineHeight: 16, fontWeight: '500' },
    value: { color: theme.colors.text.heading, fontSize: 24, lineHeight: 29, fontWeight: '700' },
    caption: {
      color: theme.colors.text.secondary,
      fontSize: 11,
      lineHeight: 13,
      fontWeight: '500',
    },
  });

  return (
    <View accessibilityLabel="Analytics overview" style={styles.grid}>
      {cards.map((card) => (
        <AppCard
          key={card.label}
          style={styles.card}
          accessibilityLabel={`${card.label} ${card.value}`}
        >
          <View style={[styles.iconContainer, { backgroundColor: card.iconBackground }]}>
            <AppText style={[styles.icon, { color: card.color }]}>{card.icon}</AppText>
          </View>
          <View style={styles.content}>
            <AppText variant="bodySmall" style={styles.label}>
              {card.label}
            </AppText>
            <AppText variant="heading2" style={styles.value}>
              {card.value}
            </AppText>
            <AppText variant="caption" style={[styles.caption, { color: card.color }]}>
              {card.caption}
            </AppText>
          </View>
        </AppCard>
      ))}
    </View>
  );
};
