import dayjs from 'dayjs';
import { StyleSheet, View } from 'react-native';

import { AppCard, AppEmptyState, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { DailyTrendResponse } from '../types';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WeeklyActivityCard = ({ dailyTrends }: { dailyTrends: DailyTrendResponse[] }) => {
  const { theme } = useTheme();
  const days = DAYS.map((label) => ({ label, value: 0 }));
  dailyTrends.forEach(({ date, transactionCount }) => {
    const parsedDate = dayjs(date);
    if (parsedDate.isValid()) days[(parsedDate.day() + 6) % 7].value += transactionCount;
  });
  const maximum = Math.max(...days.map((day) => day.value), 0);
  const styles = StyleSheet.create({
    card: {
      minHeight: 253,
      paddingHorizontal: 20,
      paddingBottom: 20,
      borderRadius: 22,
      borderWidth: 0,
      ...theme.shadows.header,
    },
    title: { color: theme.colors.text.heading, marginTop: theme.spacing.md },
    chart: {
      height: 180,
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginTop: theme.spacing.md,
    },
    day: {
      flex: 1,
      height: '100%',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: theme.spacing.sm,
    },
    bar: { width: 22, borderRadius: theme.radius.lg, backgroundColor: '#BFDBFE' },
    active: { backgroundColor: theme.colors.primary },
    label: { color: theme.colors.text.primary, fontSize: 16, lineHeight: 19 },
  });
  return (
    <AppCard testID="analytics-weekly-activity" style={styles.card}>
      {maximum === 0 ? (
        <AppEmptyState
          title="No weekly activity yet"
          description="Your weekday activity will appear when transactions are available."
        />
      ) : (
        <>
          <AppText variant="heading3" style={styles.title}>
            Weekly Activity
          </AppText>
          <View style={styles.chart}>
            {days.map((day) => (
              <View key={day.label} style={styles.day}>
                <View
                  style={[
                    styles.bar,
                    { height: Math.max((day.value / maximum) * 170, 20) },
                    day.value === maximum && styles.active,
                  ]}
                />
                <AppText variant="body" style={styles.label}>
                  {day.label}
                </AppText>
              </View>
            ))}
          </View>
        </>
      )}
    </AppCard>
  );
};
