import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';
import type { CategorySummary } from '../types';
import { CategoryIconTile } from './CategoryIconTile';

type CategoryRowProps = {
  category: CategorySummary;
  currency?: string;
  showMetrics?: boolean;
};

export const CategoryRow = ({ category, currency, showMetrics = false }: CategoryRowProps) => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    card: {
      minHeight: showMetrics ? 86 : 82,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: showMetrics ? 14 : theme.spacing.md,
      borderWidth: 0,
      borderRadius: showMetrics ? 20 : 18,
      ...(showMetrics
        ? {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.05,
            shadowRadius: 24,
            elevation: 3,
          }
        : {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.04,
            shadowRadius: 18,
            elevation: 2,
          }),
    },
    details: { flex: 1, minWidth: 0 },
    name: {
      color: '#111827',
      fontSize: showMetrics ? 18.7 : 16,
      fontWeight: showMetrics ? '700' : '600',
      lineHeight: showMetrics ? 23 : 19,
    },
    count: { color: theme.colors.text.secondary, marginTop: theme.spacing.xs },
    amount: {
      color: '#111827',
      fontSize: 16,
      fontWeight: '700',
      lineHeight: 19,
    },
    chevron: { marginLeft: -6 },
  });

  return (
    <AppCard
      accessible
      accessibilityLabel={
        showMetrics
          ? `${category.name}, ${category.transactionCount} transactions, ${formatCurrency(category.amount, currency)}`
          : category.name
      }
      style={styles.card}
    >
      <CategoryIconTile
        backgroundColor={category.iconBackground}
        icon={category.icon}
        label={category.name}
        borderRadius={16}
        iconSize={showMetrics ? 30 : 28}
        size={54}
      />
      <View style={styles.details}>
        <AppText numberOfLines={2} variant="bodyMedium" style={styles.name}>
          {category.name}
        </AppText>
        {showMetrics ? (
          <AppText variant="bodySmall" style={styles.count}>
            {category.transactionCount}{' '}
            {category.transactionCount === 1 ? 'Transaction' : 'Transactions'}
          </AppText>
        ) : null}
      </View>
      {showMetrics ? (
        <>
          <AppText variant="bodyMedium" style={styles.amount}>
            {formatCurrency(category.amount, currency)}
          </AppText>
          <View style={styles.chevron}>
            <Svg height={24} viewBox="0 0 24 24" width={24}>
              <Path
                d="m9 5 7 7-7 7"
                fill="none"
                stroke={theme.colors.disabled}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </Svg>
          </View>
        </>
      ) : null}
    </AppCard>
  );
};
