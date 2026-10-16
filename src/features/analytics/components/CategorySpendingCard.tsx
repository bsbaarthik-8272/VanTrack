import { StyleSheet, View } from 'react-native';
import PieChart from 'react-native-pie-chart';

import { AppCard, AppEmptyState, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';
import type { CategoryAnalyticsResponse } from '../types';

type CategorySpendingCardProps = {
  analytics: CategoryAnalyticsResponse;
};

const categoryColors = ['#2563EB', '#22C55E', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6'];

const getCategoryColor = (index: number) => {
  if (index < categoryColors.length) {
    return categoryColors[index];
  }

  return `hsl(${(index * 137.508) % 360}, 68%, 48%)`;
};

export const CategorySpendingCard = ({ analytics }: CategorySpendingCardProps) => {
  const { theme } = useTheme();
  const categories = analytics.categories.filter((category) => category.totalExpense > 0);
  const categoriesWithColors = categories.map((category, index) => ({
    ...category,
    color: getCategoryColor(index),
  }));
  const topCategories = [...categoriesWithColors]
    .sort((first, second) => second.totalExpense - first.totalExpense)
    .slice(0, 4);
  const chartData = categoriesWithColors.map((category) => ({
    value: category.totalExpense,
    color: category.color,
  }));

  const styles = StyleSheet.create({
    container: { gap: theme.spacing.md },
    highlight: {
      alignSelf: 'flex-start',
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.full,
      backgroundColor: '#FFF7E6',
      color: theme.colors.status.warning,
    },
    content: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
    list: { flex: 1, gap: theme.spacing.sm },
    categoryHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: theme.spacing.xs,
    },
    categoryName: { color: theme.colors.text.primary, fontWeight: '600', flexShrink: 1 },
    legendName: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      flexShrink: 1,
    },
    legendDot: { width: 8, height: 8, borderRadius: theme.radius.full },
    percentage: { color: theme.colors.text.secondary },
    rail: {
      height: 6,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceMuted,
    },
    bar: { height: 6, borderRadius: theme.radius.full },
    amount: { color: theme.colors.text.secondary },
    chartWrapper: { width: 124, height: 124, alignItems: 'center', justifyContent: 'center' },
    centerLabel: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
    centerAmount: { color: theme.colors.text.heading, fontWeight: '700' },
    centerCaption: { color: theme.colors.text.secondary },
  });

  return (
    <AppCard testID="analytics-category-spending">
      {categories.length === 0 ? (
        <AppEmptyState
          title="No category spending yet"
          description="Category analysis will appear when expense transactions are available."
        />
      ) : (
        <View style={styles.container}>
          <AppText variant="heading3">Category Spending</AppText>
          <AppText variant="caption" style={styles.highlight}>
            Highest spending: {analytics.highestSpendingCategory}
          </AppText>
          <View style={styles.content}>
            <View style={styles.chartWrapper}>
              <PieChart
                widthAndHeight={124}
                series={chartData}
                cover={{ radius: 0.68, color: theme.colors.surface }}
              />
              <View style={styles.centerLabel} pointerEvents="none">
                <AppText variant="bodyMedium" style={styles.centerAmount}>
                  {formatCurrency(analytics.highestExpense)}
                </AppText>
                <AppText variant="caption" style={styles.centerCaption}>
                  Top category
                </AppText>
              </View>
            </View>
            <View style={styles.list}>
              {topCategories.map((category) => (
                <View
                  key={category.category}
                  accessibilityLabel={`${category.category} ${category.percentage}%`}
                >
                  <View style={styles.categoryHeader}>
                    <View style={styles.legendName}>
                      <View style={[styles.legendDot, { backgroundColor: category.color }]} />
                      <AppText variant="caption" style={styles.categoryName}>
                        {category.category}
                      </AppText>
                    </View>
                    <AppText variant="caption" style={styles.percentage}>
                      {category.percentage}%
                    </AppText>
                  </View>
                  <View style={styles.rail}>
                    <View
                      style={[
                        styles.bar,
                        {
                          width: `${Math.min(Math.max(category.percentage, 0), 100)}%`,
                          backgroundColor: category.color,
                        },
                      ]}
                    />
                  </View>
                  <AppText variant="caption" style={styles.amount}>
                    {formatCurrency(category.totalExpense)}
                  </AppText>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}
    </AppCard>
  );
};
