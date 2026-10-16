import dayjs from 'dayjs';
import { StyleSheet, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { AppCard, AppEmptyState, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { formatCurrency } from '../../../shared/utils/currency';
import type { DailyTrendResponse, MonthlyTrendResponse } from '../types';

type IncomeExpenseTrendCardProps = {
  trend: MonthlyTrendResponse;
};

const toChartData = (trends: DailyTrendResponse[], field: 'income' | 'expense') =>
  trends.map((trend) => ({
    value: trend[field],
    label: dayjs(trend.date).isValid() ? dayjs(trend.date).format('D MMM') : trend.date,
  }));

export const IncomeExpenseTrendCard = ({ trend }: IncomeExpenseTrendCardProps) => {
  const { theme } = useTheme();
  const incomeData = toChartData(trend.dailyTrends, 'income');
  const expenseData = toChartData(trend.dailyTrends, 'expense');
  const hasData = incomeData.length > 0;

  const styles = StyleSheet.create({
    card: {
      minHeight: 357,
      padding: theme.spacing.lg,
      borderRadius: 20,
      borderWidth: 0,
      ...theme.shadows.header,
    },
    container: { gap: theme.spacing.md },
    subtitle: { color: theme.colors.text.secondary },
    legend: { flexDirection: 'row', gap: theme.spacing.md },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs },
    legendDot: { width: 8, height: 8, borderRadius: theme.radius.full },
    totals: { flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.md },
    totalLabel: {
      color: theme.colors.text.secondary,
      fontSize: 11,
      lineHeight: 13,
      fontWeight: '500',
    },
    totalValue: {
      color: theme.colors.text.heading,
      fontSize: 16,
      lineHeight: 19,
      fontWeight: '700',
    },
    axisLabel: { color: theme.colors.text.secondary, fontSize: 10 },
  });

  return (
    <AppCard testID="analytics-income-expense-trend" style={styles.card}>
      {!hasData ? (
        <AppEmptyState
          title="No monthly trend available"
          description="Daily income and expense activity will appear here when transactions are available."
        />
      ) : (
        <View style={styles.container}>
          <View>
            <AppText variant="heading3">Income vs Expense</AppText>
            <AppText variant="bodySmall" style={styles.subtitle}>
              Daily activity for the current month
            </AppText>
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: theme.colors.primary }]} />
              <AppText variant="caption">Income</AppText>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: theme.colors.status.error }]} />
              <AppText variant="caption">Expense</AppText>
            </View>
          </View>
          <LineChart
            data={incomeData}
            data2={expenseData}
            color1={theme.colors.primary}
            color2={theme.colors.status.error}
            dataPointsColor1={theme.colors.primary}
            dataPointsColor2={theme.colors.status.error}
            thickness1={3}
            thickness2={3}
            curved
            hideYAxisText
            yAxisThickness={0}
            xAxisColor={theme.colors.border.subtle}
            rulesColor={theme.colors.border.subtle}
            xAxisLabelTextStyle={styles.axisLabel}
            spacing={52}
            initialSpacing={12}
            endSpacing={12}
            height={180}
            adjustToWidth
          />
          <View style={styles.totals}>
            <View>
              <AppText variant="caption" style={styles.totalLabel}>
                Net cash flow
              </AppText>
              <AppText
                variant="bodyMedium"
                style={[styles.totalValue, { color: theme.colors.status.success }]}
              >
                {formatCurrency(trend.totalSavings)}
              </AppText>
            </View>
            <View>
              <AppText variant="caption" style={styles.totalLabel}>
                Monthly expenses
              </AppText>
              <AppText variant="bodyMedium" style={styles.totalValue}>
                {formatCurrency(trend.totalExpense)}
              </AppText>
            </View>
          </View>
        </View>
      )}
    </AppCard>
  );
};
