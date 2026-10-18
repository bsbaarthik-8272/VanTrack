import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { CategoryFilter } from '../types';

const filters: { label: string; value: CategoryFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Expense', value: 'EXPENSE' },
  { label: 'Income', value: 'INCOME' },
];

type CategoryTypeFilterProps = {
  value: CategoryFilter;
  onChange: (filter: CategoryFilter) => void;
};

export const CategoryTypeFilter = ({ value, onChange }: CategoryTypeFilterProps) => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    container: {
      width: '100%',
      height: 52,
      flexDirection: 'row',
      padding: 6,
      borderRadius: 16,
      backgroundColor: '#EDF2F7',
    },
    option: {
      flex: 1,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
    },
    selected: {
      backgroundColor: theme.colors.primary,
    },
    label: {
      color: '#000000',
      fontSize: 13.3,
      fontWeight: '600',
      lineHeight: 16,
    },
    selectedLabel: { color: theme.colors.text.inverse },
  });

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {filters.map((filter) => {
        const selected = filter.value === value;

        return (
          <Pressable
            key={filter.value}
            accessibilityLabel={`${filter.label} categories`}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(filter.value)}
            style={({ pressed }) => [
              styles.option,
              selected && styles.selected,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <AppText variant="label" style={[styles.label, selected && styles.selectedLabel]}>
              {filter.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};
