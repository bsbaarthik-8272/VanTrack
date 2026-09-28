import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { DropdownIcon } from '../../../assets/svg';
import { useTheme } from '../../../shared/theme';
import { TRANSACTION_CATEGORY_OPTIONS } from '../filters';
import type { TransactionSortBy, TransactionSortDirection, TransactionType } from '../types';
import { TransactionFilterSheet } from './TransactionFilterSheet';

export type TransactionDateRange = 'TODAY' | 'THIS_MONTH';

export interface TransactionFiltersProps {
  transactionType?: TransactionType;
  category?: string;
  dateRange: TransactionDateRange;

  sortBy: TransactionSortBy;
  sortDirection: TransactionSortDirection;

  onTransactionTypeChange: (transactionType?: TransactionType) => void;

  onCategoryChange: (category?: string) => void;

  onDateRangeChange: (dateRange: TransactionDateRange) => void;

  onSortChange: (sortBy: TransactionSortBy, sortDirection: TransactionSortDirection) => void;
}

type SortOption = {
  label: string;
  value: string;
  sortBy: TransactionSortBy;
  sortDirection: TransactionSortDirection;
};

const SORT_OPTIONS: ReadonlyArray<SortOption> = [
  {
    label: 'Newest first',
    value: 'transactionDate_DESC',
    sortBy: 'transactionDate',
    sortDirection: 'DESC',
  },
  {
    label: 'Oldest first',
    value: 'transactionDate_ASC',
    sortBy: 'transactionDate',
    sortDirection: 'ASC',
  },
  {
    label: 'Amount: High to Low',
    value: 'amount_DESC',
    sortBy: 'amount',
    sortDirection: 'DESC',
  },
  {
    label: 'Amount: Low to High',
    value: 'amount_ASC',
    sortBy: 'amount',
    sortDirection: 'ASC',
  },
  {
    label: 'Merchant: A to Z',
    value: 'merchant_ASC',
    sortBy: 'merchant',
    sortDirection: 'ASC',
  },
  {
    label: 'Merchant: Z to A',
    value: 'merchant_DESC',
    sortBy: 'merchant',
    sortDirection: 'DESC',
  },
];

export const TransactionFilters = ({
  transactionType,
  category,
  dateRange,
  sortBy,
  sortDirection,
  onTransactionTypeChange,
  onCategoryChange,
  onDateRangeChange,
  onSortChange,
}: TransactionFiltersProps) => {
  const { theme } = useTheme();

  const [isCategorySheetVisible, setIsCategorySheetVisible] = useState(false);
  const [isSortSheetVisible, setIsSortSheetVisible] = useState(false);

  const styles = createStyles(theme);

  const transactionTypeOptions: ReadonlyArray<{
    label: string;
    value?: TransactionType;
  }> = [
    {
      label: 'All',
      value: undefined,
    },
    {
      label: 'Expense',
      value: 'EXPENSE',
    },
    {
      label: 'Income',
      value: 'INCOME',
    },
  ];

  const isTransactionTypeActive = (value?: TransactionType) => value === transactionType;

  const handleCategorySelect = (value: string) => {
    onCategoryChange(value || undefined);
  };

  const selectedSortValue = `${sortBy}_${sortDirection}`;

  const selectedSortOption = SORT_OPTIONS.find((option) => option.value === selectedSortValue);

  const handleSortSelect = (value: string) => {
    const selectedOption = SORT_OPTIONS.find((option) => option.value === value);

    if (!selectedOption) {
      return;
    }

    onSortChange(selectedOption.sortBy, selectedOption.sortDirection);
  };

  return (
    <>
      <View style={styles.container}>
        {/* Transaction Type */}
        <View
          style={styles.typeFilterRow}
          accessibilityRole="radiogroup"
          accessibilityLabel="Transaction type filter"
        >
          {transactionTypeOptions.map((option) => {
            const active = isTransactionTypeActive(option.value);

            return (
              <TouchableOpacity
                key={option.label}
                accessibilityRole="radio"
                accessibilityLabel={`${option.label} transactions`}
                accessibilityState={{
                  selected: active,
                }}
                onPress={() => onTransactionTypeChange(option.value)}
                style={[styles.typeFilter, active && styles.typeFilterActive]}
              >
                <Text style={[styles.typeFilterText, active && styles.typeFilterTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Secondary Filters */}
        <View style={styles.secondaryFilterRow}>
          {/* Category */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Select transaction category"
            accessibilityState={{
              expanded: isCategorySheetVisible,
            }}
            onPress={() => setIsCategorySheetVisible(true)}
            style={styles.secondaryFilter}
          >
            <Text style={styles.secondaryFilterText} numberOfLines={1} ellipsizeMode="tail">
              {category || 'Category'}
            </Text>

            <DropdownIcon width={20} height={20} />
          </TouchableOpacity>

          {/* Date Range */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Select transaction date range"
            onPress={() => onDateRangeChange(dateRange === 'THIS_MONTH' ? 'TODAY' : 'THIS_MONTH')}
            style={styles.secondaryFilter}
          >
            <Text style={styles.secondaryFilterText} numberOfLines={1} ellipsizeMode="tail">
              {dateRange === 'TODAY' ? 'Today' : 'This Month'}
            </Text>

            <DropdownIcon width={20} height={20} />
          </TouchableOpacity>

          {/* Sort */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Select transaction sort order"
            accessibilityState={{
              expanded: isSortSheetVisible,
            }}
            onPress={() => setIsSortSheetVisible(true)}
            style={styles.secondaryFilter}
          >
            <Text style={styles.secondaryFilterText} numberOfLines={1}>
              {selectedSortOption?.label ?? 'Sort'}
            </Text>

            <DropdownIcon width={20} height={20} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Bottom Sheet */}
      <TransactionFilterSheet
        visible={isCategorySheetVisible}
        title="Select Category"
        options={TRANSACTION_CATEGORY_OPTIONS}
        selectedValue={category ?? ''}
        onSelect={handleCategorySelect}
        onClose={() => setIsCategorySheetVisible(false)}
      />

      {/* Sort Bottom Sheet */}
      <TransactionFilterSheet
        visible={isSortSheetVisible}
        title="Sort Transactions"
        options={SORT_OPTIONS}
        selectedValue={selectedSortValue}
        onSelect={handleSortSelect}
        onClose={() => setIsSortSheetVisible(false)}
      />
    </>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      width: '100%',
      gap: theme.spacing.sm,
    },

    typeFilterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },

    typeFilter: {
      minHeight: theme.spacing.xl,
      paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
      paddingVertical: theme.spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
    },

    typeFilterActive: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primary,
    },

    typeFilterText: {
      ...theme.typography.caption,
      fontWeight: '600',
      color: theme.colors.text.primary,
    },

    typeFilterTextActive: {
      color: theme.colors.text.inverse,
    },

    secondaryFilterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },

    secondaryFilter: {
      minHeight: theme.spacing.xl,
      paddingHorizontal: theme.spacing.sm + theme.spacing.xs,
      paddingVertical: theme.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
      flexShrink: 1,
    },

    secondaryFilterText: {
      ...theme.typography.caption,
      fontWeight: '600',
      color: theme.colors.text.primary,
      flexShrink: 1,
    },
  });
