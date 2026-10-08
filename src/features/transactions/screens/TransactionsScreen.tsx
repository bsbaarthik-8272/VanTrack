import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { MAIN_ROUTES } from '../../../shared/constants/routes';
import { useTheme } from '../../../shared/theme';
import type { MainStackParamList } from '../../../shared/types/navigation';
import {
  ManualTransactionButton,
  TransactionEmptyState,
  TransactionErrorState,
  TransactionFilters,
  TransactionList,
  TransactionLoadingState,
  TransactionSearchBar,
  TransactionsHeader,
} from '../components';
import type { TransactionDateRange } from '../components/TransactionFilters';
import { useDebouncedValue, useTransactionSearchQuery } from '../hooks';
import type {
  TransactionResponse,
  TransactionSortBy,
  TransactionSortDirection,
  TransactionType,
} from '../types';
import { getTransactionDateRange } from '../utils';

type TransactionsNavigationProp = NativeStackNavigationProp<MainStackParamList>;

export const TransactionsScreen = () => {
  const { theme } = useTheme();

  const navigation = useNavigation<TransactionsNavigationProp>();

  const [merchant, setMerchant] = useState('');

  const debouncedMerchant = useDebouncedValue(merchant.trim(), 400);

  const [transactionType, setTransactionType] = useState<TransactionType | undefined>(undefined);

  const [category, setCategory] = useState<string | undefined>(undefined);

  const [dateRange, setDateRange] = useState<TransactionDateRange>('THIS_MONTH');

  const [sortBy, setSortBy] = useState<TransactionSortBy>('transactionDate');

  const [sortDirection, setSortDirection] = useState<TransactionSortDirection>('DESC');

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [refreshError, setRefreshError] = useState(false);

  const dateParams = getTransactionDateRange(dateRange);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useTransactionSearchQuery({
    merchant: debouncedMerchant || undefined,
    category: category || undefined,
    transactionType,
    startDate: dateParams.startDate,
    endDate: dateParams.endDate,
    sortBy,
    sortDirection,
    size: 20,
  });

  const transactions = data?.pages.flatMap((page) => page.transactions) ?? [];

  /**
   * Opens the transaction details screen.
   *
   * Task 18:
   * Transactions List
   *        ↓
   * Transaction Details
   *
   * Only the transaction ID is passed.
   */
  const handleTransactionPress = (transaction: TransactionResponse) => {
    navigation.navigate(MAIN_ROUTES.TRANSACTION_DETAILS, {
      transactionId: transaction.id,
    });
  };

  const handleAddTransaction = () => {
    navigation.navigate(MAIN_ROUTES.ADD_TRANSACTION);
  };

  const handleClearSearch = () => {
    setMerchant('');
  };

  const handleClearFilters = () => {
    setTransactionType(undefined);
    setCategory(undefined);
    setDateRange('THIS_MONTH');
  };

  const handleRetry = async () => {
    setRefreshError(false);

    try {
      await refetch();
    } catch {
      // TanStack Query exposes the error through query state.
    }
  };

  const handleRetryNextPage = () => {
    if (isFetchingNextPage) {
      return;
    }

    fetchNextPage().catch(() => undefined);
  };

  const handleLoadMore = () => {
    if (!hasNextPage || isFetchingNextPage) {
      return;
    }

    fetchNextPage().catch(() => undefined);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshError(false);

    try {
      const result = await refetch();

      if (result.isError) {
        setRefreshError(true);
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const hasSearch = debouncedMerchant.length > 0;

  const hasFilters =
    transactionType !== undefined || category !== undefined || dateRange !== 'THIS_MONTH';

  const emptyStateVariant =
    hasSearch && hasFilters
      ? 'NO_FILTER_RESULTS'
      : hasSearch
        ? 'NO_SEARCH_RESULTS'
        : hasFilters
          ? 'NO_FILTER_RESULTS'
          : 'NO_TRANSACTIONS';

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    content: {
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
    },

    search: {
      marginTop: theme.spacing.sm,
    },

    filters: {
      marginTop: theme.spacing.sm,
    },

    listHeader: {
      marginTop: theme.spacing.sm,
    },

    listContainer: {
      flex: 1,
      marginTop: theme.spacing.sm,
      position: 'relative',
    },

    stateContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    emptyStateContent: {
      flexGrow: 1,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TransactionsHeader
          title="Transactions"
          subtitle="Manage your expenses with fast search and filters"
          onBackPress={() => navigation.goBack()}
        />

        <View style={styles.search}>
          <TransactionSearchBar value={merchant} onChangeText={setMerchant} />
        </View>

        <View style={styles.filters}>
          <TransactionFilters
            transactionType={transactionType}
            category={category}
            dateRange={dateRange}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onTransactionTypeChange={setTransactionType}
            onCategoryChange={setCategory}
            onDateRangeChange={setDateRange}
            onSortChange={(nextSortBy, nextSortDirection) => {
              setSortBy(nextSortBy);
              setSortDirection(nextSortDirection);
            }}
          />
        </View>

        {/* <View style={styles.listHeader}>
          <TransactionListHeader title="Transactions" count={data?.pages[0]?.totalElements} />
        </View> */}

        <View style={styles.listContainer}>
          {isLoading ? (
            <View style={styles.stateContainer}>
              <TransactionLoadingState />
            </View>
          ) : isError ? (
            <TransactionErrorState
              error={{
                message: error instanceof Error ? error.message : 'Unable to load transactions.',
              }}
              onRetry={handleRetry}
            />
          ) : transactions.length === 0 ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.emptyStateContent}
              refreshControl={
                <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
              }
            >
              <TransactionEmptyState
                variant={emptyStateVariant}
                onAddTransaction={handleAddTransaction}
                onClearSearch={handleClearSearch}
                onClearFilters={handleClearFilters}
              />
            </ScrollView>
          ) : (
            <>
              <TransactionList
                transactions={transactions}
                onTransactionPress={handleTransactionPress}
                onEndReached={handleLoadMore}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
                isFetchNextPageError={isFetchNextPageError}
                onRetryNextPage={handleRetryNextPage}
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                refreshError={refreshError}
                onRetryRefresh={handleRefresh}
              />

              <ManualTransactionButton onPress={handleAddTransaction} />
            </>
          )}
        </View>
      </View>
    </View>
  );
};
