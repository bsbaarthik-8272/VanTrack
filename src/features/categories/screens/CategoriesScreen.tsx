import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { AppErrorState, AppHeader, AppLoader, AppScreen } from '../../../shared/components';
import { handleAppError } from '../../../shared/errors';
import { useTheme } from '../../../shared/theme';
import { useProfile } from '../../profile/hooks';
import {
  AddCategoryButton,
  AllCategoriesSection,
  CategoryTypeFilter,
  FrequentlyUsedSection,
} from '../components';
import { useCategoriesQuery } from '../hooks';
import type { CategoryFilter } from '../types';
import { filterCategorySummaries, getFrequentlyUsedCategories } from '../utils';

export const CategoriesScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [filter, setFilter] = useState<CategoryFilter>('ALL');
  const categoriesQuery = useCategoriesQuery();
  const profileQuery = useProfile();
  const categories = filterCategorySummaries(categoriesQuery.data ?? [], filter);
  const frequentCategories = getFrequentlyUsedCategories(categories);
  const frequentCategoryIds = new Set(frequentCategories.map((category) => category.id));
  const allCategories = categories.filter((category) => !frequentCategoryIds.has(category.id));

  const styles = StyleSheet.create({
    content: {
      gap: theme.spacing.sectionGap,
      paddingBottom: theme.spacing.xxl + theme.dimensions.tabBarHeight,
    },
    error: { flex: 1 },
    addButton: {
      position: 'absolute',
      right: 19,
      bottom: 9,
    },
  });

  if (categoriesQuery.isLoading && !categoriesQuery.data) {
    return <AppLoader fullScreen message="Loading categories..." />;
  }

  if (categoriesQuery.isError) {
    return (
      <View style={styles.error}>
        <AppErrorState
          error={handleAppError(categoriesQuery.error).userFacing}
          onRetry={() => {
            categoriesQuery.refetch();
          }}
          title="Unable to load categories"
        />
      </View>
    );
  }

  return (
    <AppScreen
      scrollable
      style={{ backgroundColor: theme.colors.backgroundSubtle }}
      contentContainerStyle={styles.content}
      overlay={
        <View style={styles.addButton}>
          <AddCategoryButton />
        </View>
      }
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            accessibilityLabel="Refresh categories"
            onRefresh={() => {
              categoriesQuery.refetch();
            }}
            refreshing={categoriesQuery.isRefetching}
          />
        ),
      }}
    >
      <AppHeader
        backAccessibilityLabel="Return to profile"
        onBackPress={() => navigation.goBack()}
        subtitle="Manage your expense categories"
        title="Categories"
      />
      <CategoryTypeFilter value={filter} onChange={setFilter} />
      <FrequentlyUsedSection
        categories={frequentCategories}
        currency={profileQuery.data?.currency}
      />
      <AllCategoriesSection categories={allCategories} />
    </AppScreen>
  );
};
