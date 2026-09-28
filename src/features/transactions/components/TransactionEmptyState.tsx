import { StyleSheet, View } from 'react-native';

import { AppButton } from '../../../shared/components/buttons';
import { AppEmptyState } from '../../../shared/components/feedback';
import { AppIcon } from '../../../shared/components/icons';
import { useTheme } from '../../../shared/theme';

export type TransactionEmptyStateVariant =
  'NO_TRANSACTIONS' | 'NO_SEARCH_RESULTS' | 'NO_FILTER_RESULTS';

export interface TransactionEmptyStateProps {
  variant: TransactionEmptyStateVariant;
  onAddTransaction?: () => void;
  onClearSearch?: () => void;
  onClearFilters?: () => void;
}

export const TransactionEmptyState = ({
  variant,
  onAddTransaction,
  onClearSearch,
  onClearFilters,
}: TransactionEmptyStateProps) => {
  const { theme } = useTheme();

  const styles = createStyles(theme);

  const getContent = () => {
    switch (variant) {
      case 'NO_SEARCH_RESULTS':
        return {
          title: 'No matching transactions',
          description: 'We could not find any transactions matching your search.',
          icon: (
            <AppIcon
              name="search"
              size={theme.dimensions.iconSize}
              color={theme.colors.primary}
              accessibilityLabel="No search results"
            />
          ),
          action: onClearSearch ? (
            <View style={styles.action}>
              <AppButton onPress={onClearSearch}>Clear Search</AppButton>
            </View>
          ) : undefined,
        };

      case 'NO_FILTER_RESULTS':
        return {
          title: 'No transactions match your filters',
          description: 'Try changing or clearing your filters to see more transactions.',
          icon: (
            <AppIcon
              name="search"
              size={theme.dimensions.iconSize}
              color={theme.colors.primary}
              accessibilityLabel="No filtered transactions"
            />
          ),
          action: onClearFilters ? (
            <View style={styles.action}>
              <AppButton onPress={onClearFilters}>Clear Filters</AppButton>
            </View>
          ) : undefined,
        };

      case 'NO_TRANSACTIONS':
      default:
        return {
          title: 'No transactions yet',
          description: 'Start tracking your expenses and income by adding your first transaction.',
          icon: (
            <AppIcon
              name="add"
              size={theme.dimensions.iconSize}
              color={theme.colors.primary}
              accessibilityLabel="Add transaction"
            />
          ),
          action: onAddTransaction ? (
            <View style={styles.action}>
              <AppButton onPress={onAddTransaction}>Add Transaction</AppButton>
            </View>
          ) : undefined,
        };
    }
  };

  const content = getContent();

  return (
    <AppEmptyState
      title={content.title}
      description={content.description}
      icon={content.icon}
      action={content.action}
    />
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    action: {
      marginTop: theme.spacing.lg,
    },
  });
