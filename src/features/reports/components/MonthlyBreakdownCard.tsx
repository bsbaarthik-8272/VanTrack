import { useState } from 'react';
import { type DimensionValue, Pressable, StyleSheet, View } from 'react-native';

import { AppCard, AppEmptyState, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { ReportMonthlyBreakdownPoint } from '../types';

export interface MonthlyBreakdownCardProps {
  data: ReportMonthlyBreakdownPoint[];
  period: string;
}

export const MonthlyBreakdownCard = ({ data, period }: MonthlyBreakdownCardProps) => {
  const { theme } = useTheme();
  const [selectedBar, setSelectedBar] = useState<string | null>(null);

  const maxValue = Math.max(...data.flatMap((item) => [item.income, item.expense]), 1);

  const formatAmount = (amount: number) =>
    `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  const styles = StyleSheet.create({
    container: {
      gap: theme.spacing.md,
    },
    header: {
      gap: theme.spacing.xs,
    },
    subtitle: {
      color: theme.colors.text.secondary,
    },
    chart: {
      height: 150,
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
    },
    column: {
      flex: 1,
      height: '100%',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    bars: {
      width: '100%',
      height: 115,
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'center',
      gap: 3,
      overflow: 'visible',
    },
    barTouchTarget: {
      width: theme.spacing.md,
      height: '100%',
      alignItems: 'center',
      justifyContent: 'flex-end',
      overflow: 'visible',
    },
    bar: {
      width: 8,
      borderRadius: theme.radius.full,
    },
    incomeBar: {
      backgroundColor: theme.colors.primary,
    },
    expenseBar: {
      backgroundColor: theme.colors.status.warning,
    },
    selectedBar: {
      opacity: 0.55,
    },
    valueTag: {
      position: 'absolute',
      left: -theme.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.xs / 2,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.text.heading,
    },
    valueTagText: {
      color: theme.colors.text.inverse,
      fontSize: theme.typography.caption.fontSize - 2,
      fontWeight: '600',
      lineHeight: theme.typography.caption.lineHeight - 4,
    },
    label: {
      color: theme.colors.text.secondary,
    },
    legend: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    legendDot: {
      width: 8,
      height: 8,
      borderRadius: theme.radius.full,
    },
    incomeDot: {
      backgroundColor: theme.colors.primary,
    },
    expenseDot: {
      backgroundColor: theme.colors.status.warning,
    },
  });

  return (
    <AppCard testID="monthly-breakdown-card">
      {data.length === 0 ? (
        <AppEmptyState
          testID="monthly-breakdown-empty-state"
          title="No breakdown available"
          description="Income and expense trends will appear here when transaction data is available."
        />
      ) : (
        <View style={styles.container}>
          <View style={styles.header}>
            <AppText variant="heading3">Monthly Breakdown</AppText>

            <AppText variant="bodySmall" style={styles.subtitle}>
              Income vs Expense · {period}
            </AppText>
          </View>

          <View style={styles.chart}>
            {data.map((item) => {
              const incomeHeight = `${(item.income / maxValue) * 100}%` as DimensionValue;
              const expenseHeight = `${(item.expense / maxValue) * 100}%` as DimensionValue;
              const incomeKey = `${item.label}-income`;
              const expenseKey = `${item.label}-expense`;

              return (
                <View key={item.label} style={styles.column}>
                  <View style={styles.bars}>
                    <Pressable
                      style={styles.barTouchTarget}
                      hitSlop={theme.spacing.xs}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.label} income ${formatAmount(item.income)}`}
                      accessibilityState={{ selected: selectedBar === incomeKey }}
                      onPress={() => setSelectedBar(incomeKey)}
                    >
                      {selectedBar === incomeKey ? (
                        <View
                          style={[
                            styles.valueTag,
                            {
                              bottom: incomeHeight,
                              width:
                                formatAmount(item.income).length *
                                  (theme.typography.caption.fontSize - 2) *
                                  0.7 +
                                theme.spacing.xs * 2,
                            },
                          ]}
                        >
                          <AppText numberOfLines={1} style={styles.valueTagText}>
                            {formatAmount(item.income)}
                          </AppText>
                        </View>
                      ) : null}
                      <View
                        style={[
                          styles.bar,
                          styles.incomeBar,
                          { height: incomeHeight },
                          selectedBar === incomeKey && styles.selectedBar,
                        ]}
                      />
                    </Pressable>

                    <Pressable
                      style={styles.barTouchTarget}
                      hitSlop={theme.spacing.xs}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.label} expense ${formatAmount(item.expense)}`}
                      accessibilityState={{ selected: selectedBar === expenseKey }}
                      onPress={() => setSelectedBar(expenseKey)}
                    >
                      {selectedBar === expenseKey ? (
                        <View
                          style={[
                            styles.valueTag,
                            {
                              bottom: expenseHeight,
                              width:
                                formatAmount(item.expense).length *
                                  (theme.typography.caption.fontSize - 2) *
                                  0.7 +
                                theme.spacing.xs * 2,
                            },
                          ]}
                        >
                          <AppText numberOfLines={1} style={styles.valueTagText}>
                            {formatAmount(item.expense)}
                          </AppText>
                        </View>
                      ) : null}
                      <View
                        style={[
                          styles.bar,
                          styles.expenseBar,
                          { height: expenseHeight },
                          selectedBar === expenseKey && styles.selectedBar,
                        ]}
                      />
                    </Pressable>
                  </View>

                  <AppText variant="caption" style={styles.label}>
                    {item.label}
                  </AppText>
                </View>
              );
            })}
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.incomeDot]} />
              <AppText variant="caption">Income</AppText>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.expenseDot]} />
              <AppText variant="caption">Expense</AppText>
            </View>
          </View>
        </View>
      )}
    </AppCard>
  );
};
