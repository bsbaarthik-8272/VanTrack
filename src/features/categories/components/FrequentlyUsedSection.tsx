import { StyleSheet, View } from 'react-native';

import { AppEmptyState, AppText } from '../../../shared/components';
import type { CategorySummary } from '../types';
import { CategoryRow } from './CategoryRow';

type FrequentlyUsedSectionProps = {
  categories: readonly CategorySummary[];
  currency?: string;
};

export const FrequentlyUsedSection = ({ categories, currency }: FrequentlyUsedSectionProps) => {
  const styles = StyleSheet.create({
    container: { gap: 14 },
    heading: {
      color: '#111827',
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 22,
    },
  });

  return (
    <View style={styles.container}>
      <AppText accessibilityRole="header" variant="heading3" style={styles.heading}>
        Frequently Used
      </AppText>
      {categories.length === 0 ? (
        <AppEmptyState
          title="No category activity yet"
          description="Frequently used categories will appear after transactions are added."
        />
      ) : (
        categories.map((category) => (
          <CategoryRow key={category.id} category={category} currency={currency} showMetrics />
        ))
      )}
    </View>
  );
};
