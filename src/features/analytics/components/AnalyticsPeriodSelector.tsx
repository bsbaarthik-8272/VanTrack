import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { AnalyticsPeriod } from '../types';

const periods: { label: string; value: AnalyticsPeriod }[] = [
  { label: 'Day', value: 'daily' },
  { label: 'Week', value: 'weekly' },
  { label: 'Month', value: 'monthly' },
];

type AnalyticsPeriodSelectorProps = {
  value: AnalyticsPeriod;
  onChange: (period: AnalyticsPeriod) => void;
};

export const AnalyticsPeriodSelector = ({ value, onChange }: AnalyticsPeriodSelectorProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      padding: theme.spacing.xs,
      gap: theme.spacing.xs,
      minHeight: 45,
      borderRadius: 14,
      backgroundColor: theme.colors.surfaceMuted,
    },
    option: {
      flex: 1,
      minHeight: 37,
      paddingVertical: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
    },
    optionSelected: {
      backgroundColor: theme.colors.primary,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 3,
    },
    label: {
      color: theme.colors.text.secondary,
      fontSize: 14,
      lineHeight: 17,
      fontWeight: '600',
    },
    labelSelected: { color: theme.colors.text.inverse },
  });

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {periods.map((period) => {
        const selected = period.value === value;

        return (
          <Pressable
            key={period.value}
            accessibilityRole="tab"
            accessibilityLabel={`${period.label} analytics`}
            accessibilityState={{ selected }}
            onPress={() => onChange(period.value)}
            style={({ pressed }) => [
              styles.option,
              selected && styles.optionSelected,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <AppText variant="label" style={[styles.label, selected && styles.labelSelected]}>
              {period.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};
