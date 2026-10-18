import { StyleSheet, View } from 'react-native';

import { AppEmptyState, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { CategorySummary } from '../types';
import { CategoryRow } from './CategoryRow';

type AllCategoriesSectionProps = {
  categories: readonly CategorySummary[];
};

export const AllCategoriesSection = ({ categories }: AllCategoriesSectionProps) => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    container: { gap: 13 },
    heading: {
      color: '#111827',
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 22,
    },
    rows: { gap: 12 },
  });

  return (
    <View style={styles.container}>
      <AppText accessibilityRole="header" variant="heading3" style={styles.heading}>
        All Categories
      </AppText>
      {categories.length === 0 ? (
        <AppEmptyState title="No categories found" description="Try a different category type." />
      ) : (
        <View style={styles.rows}>
          {categories.map((category) => (
            <CategoryRow key={category.id} category={category} />
          ))}
        </View>
      )}
    </View>
  );
};
