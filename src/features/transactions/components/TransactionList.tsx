import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { TransactionResponse } from '../types';
import {
  getTransactionDateSection,
  type TransactionDateSection as TransactionSection,
} from '../utils';
import { TransactionDateSection } from './TransactionDateSection';

type TransactionGroup = {
  date: TransactionSection;
  transactions: TransactionResponse[];
};

type TransactionListProps = {
  transactions: TransactionResponse[];

  onTransactionPress?: (transaction: TransactionResponse) => void;

  onEndReached?: () => void;

  isFetchingNextPage?: boolean;
  hasNextPage?: boolean;

  isFetchNextPageError?: boolean;
  onRetryNextPage?: () => void;

  refreshing?: boolean;
  onRefresh?: () => void;

  refreshError?: boolean;
  onRetryRefresh?: () => void;
};

const SECTION_ORDER: TransactionSection[] = ['Today', 'Yesterday', 'Earlier'];

export const TransactionList = ({
  transactions,
  onTransactionPress,
  onEndReached,
  isFetchingNextPage = false,
  hasNextPage = false,
  isFetchNextPageError = false,
  onRetryNextPage,
  refreshing = false,
  onRefresh,
  refreshError = false,
  onRetryRefresh,
}: TransactionListProps) => {
  const { theme } = useTheme();

  const styles = createStyles(theme);

  const groupedTransactions = transactions.reduce<
    Record<TransactionSection, TransactionResponse[]>
  >(
    (groups, transaction) => {
      const section = getTransactionDateSection(transaction.transactionDate);

      groups[section].push(transaction);

      return groups;
    },
    {
      Today: [],
      Yesterday: [],
      Earlier: [],
    },
  );

  const groups: TransactionGroup[] = SECTION_ORDER.filter(
    (section) => groupedTransactions[section].length > 0,
  ).map((section) => ({
    date: section,
    transactions: groupedTransactions[section],
  }));

  return (
    <View style={styles.container}>
      {refreshError ? (
        <View style={styles.refreshError}>
          <AppText variant="caption" style={styles.refreshErrorText}>
            Unable to refresh transactions.
          </AppText>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Retry refreshing transactions"
            onPress={onRetryRefresh}
            disabled={refreshing}
            style={styles.retryButton}
          >
            <AppText variant="caption" style={styles.retryButtonText}>
              Try Again
            </AppText>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={groups}
        keyExtractor={(item) => item.date}
        renderItem={({ item }) => (
          <View style={styles.group}>
            <TransactionDateSection
              title={item.date}
              transactions={item.transactions}
              onTransactionPress={onTransactionPress}
            />
          </View>
        )}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        refreshing={refreshing}
        onRefresh={onRefresh}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View style={styles.loadingFooter}>
              <View style={styles.loadingIndicator} />
            </View>
          ) : isFetchNextPageError ? (
            <View style={styles.paginationError}>
              <AppText variant="caption" style={styles.paginationErrorText}>
                Unable to load more transactions.
              </AppText>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Retry loading more transactions"
                onPress={onRetryNextPage}
                style={styles.retryButton}
              >
                <AppText variant="caption" style={styles.retryButtonText}>
                  Try Again
                </AppText>
              </TouchableOpacity>
            </View>
          ) : hasNextPage ? null : (
            <View style={styles.endFooter} />
          )
        }
      />
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      width: '100%',
    },

    contentContainer: {
      width: '100%',
      paddingBottom: theme.spacing.lg,
    },

    group: {
      width: '100%',
      marginBottom: theme.spacing.md,
    },

    loadingFooter: {
      minHeight: theme.spacing.xl + theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },

    loadingIndicator: {
      width: theme.spacing.md,
      height: theme.spacing.md,
      borderWidth: 2,
      borderRadius: theme.radius.full,
      borderColor: theme.colors.border.subtle,
    },

    paginationError: {
      minHeight: theme.spacing.xl + theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
    },

    paginationErrorText: {
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },

    refreshError: {
      minHeight: theme.spacing.xl + theme.spacing.md,
      paddingHorizontal: theme.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border.subtle,
      backgroundColor: theme.colors.surface,
    },

    refreshErrorText: {
      color: theme.colors.text.secondary,
      flex: 1,
    },

    retryButton: {
      minHeight: theme.spacing.xl,
      paddingHorizontal: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
    },

    retryButtonText: {
      fontWeight: '700',
      color: theme.colors.text.inverse,
    },

    endFooter: {
      height: theme.spacing.md,
    },
  });
