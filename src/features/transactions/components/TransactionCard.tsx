import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  BillsIcon,
  EntertainmentIcon,
  FitnessIcon,
  FoodIcon,
  GroceriesIcon,
  HealthIcon,
  HomeTransactionIcon,
  InsuranceIcon,
  SalaryIcon,
  ShoppingIcon,
  TravelIcon,
  UtilityIcon,
} from '../../../assets/svg';
import { AppIcon } from '../../../shared/components/icons/AppIcon';
import { useTheme } from '../../../shared/theme';
import type { TransactionResponse } from '../types';
import { getTransactionRelativeDateTime, getTransactionTime } from '../utils';
import {
  formatTransactionCategory,
  formatTransactionMerchant,
} from '../utils/transactionCategoryLabel';

type TransactionCardProps = {
  transaction: TransactionResponse;
  showRelativeDate?: boolean;
  onPress?: () => void;
};

type TransactionCategoryIconProps = {
  width: number;
  height: number;
};

type TransactionCategoryIcon = (props: TransactionCategoryIconProps) => ReactNode;

const categoryIcons: Record<string, TransactionCategoryIcon> = {
  bills: BillsIcon,
  entertainment: EntertainmentIcon,
  fitness: FitnessIcon,
  food: FoodIcon,
  groceries: GroceriesIcon,
  grocery: GroceriesIcon,
  health: HealthIcon,
  home: HomeTransactionIcon,
  house: HomeTransactionIcon,
  insurance: InsuranceIcon,
  salary: SalaryIcon,
  shopping: ShoppingIcon,
  travel: TravelIcon,
  utilities: UtilityIcon,
  utility: UtilityIcon,
};

const getCategoryIcon = (category?: string): TransactionCategoryIcon | undefined => {
  const normalizedCategory = category?.trim().toLowerCase();

  return normalizedCategory ? categoryIcons[normalizedCategory] : undefined;
};

const getTransactionType = (transactionType: string): 'INCOME' | 'EXPENSE' => {
  return transactionType.toUpperCase() === 'INCOME' ? 'INCOME' : 'EXPENSE';
};

const formatAmount = (amount: number): string => {
  return `₹${Math.abs(amount).toLocaleString('en-IN')}`;
};

const getTransactionIcon = (transactionType: 'INCOME' | 'EXPENSE'): 'receipt' | 'arrowUpRight' => {
  return transactionType === 'INCOME' ? 'receipt' : 'arrowUpRight';
};

export const TransactionCard = ({
  transaction,
  showRelativeDate = false,
  onPress,
}: TransactionCardProps) => {
  const { theme } = useTheme();

  const transactionType = getTransactionType(transaction.transactionType);

  const isIncome = transactionType === 'INCOME';

  const amountColor = isIncome ? theme.colors.status.success : theme.colors.status.error;

  const amountPrefix = isIncome ? '+' : '-';

  const iconBackground = isIncome ? theme.colors.surfaceMuted : theme.colors.background;

  const merchantLabel = formatTransactionMerchant(transaction.merchant);
  const CategoryIcon = getCategoryIcon(transaction.category);
  const categoryLabel = formatTransactionCategory(transaction.category);

  const transactionDateText = showRelativeDate
    ? getTransactionRelativeDateTime(transaction.transactionDate)
    : getTransactionTime(transaction.transactionDate);

  const styles = createStyles(theme);

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${merchantLabel}, ${categoryLabel}, ${transactionType.toLowerCase()}, ${formatAmount(transaction.amount)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.leftSection}>
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: iconBackground,
            },
          ]}
        >
          {CategoryIcon ? (
            <CategoryIcon width={34} height={34} />
          ) : (
            <AppIcon
              accessibilityLabel={isIncome ? 'Income transaction' : 'Expense transaction'}
              color={amountColor}
              name={getTransactionIcon(transactionType)}
              size={theme.dimensions.iconSize}
            />
          )}
        </View>

        <View style={styles.transactionDetails}>
          <Text numberOfLines={1} style={styles.merchant}>
            {merchantLabel}
          </Text>

          <Text numberOfLines={1} style={styles.metadata}>
            {categoryLabel}
            {transactionDateText ? ` • ${transactionDateText}` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.amountSection}>
        <Text
          style={[
            styles.amount,
            {
              color: amountColor,
            },
          ]}
        >
          {amountPrefix} {formatAmount(transaction.amount)}
        </Text>

        <Text style={styles.typeLabel}>{isIncome ? 'Income' : 'Expense'}</Text>
      </View>
    </Pressable>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    card: {
      minHeight: 76,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm + theme.spacing.xs,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm + theme.spacing.xs,
    },

    cardPressed: {
      opacity: 0.7,
    },

    leftSection: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm + theme.spacing.xs,
    },

    iconContainer: {
      width: 42,
      height: 42,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },

    transactionDetails: {
      flex: 1,
      minWidth: 0,
      gap: theme.spacing.xs,
    },

    merchant: {
      ...theme.typography.bodySmall,
      fontWeight: '600',
      color: theme.colors.text.heading,
    },

    metadata: {
      ...theme.typography.caption,
      color: theme.colors.text.secondary,
    },

    amountSection: {
      minWidth: 90,
      alignItems: 'flex-end',
      justifyContent: 'center',
      gap: theme.spacing.xs,
    },

    amount: {
      ...theme.typography.bodySmall,
      fontWeight: '700',
    },

    typeLabel: {
      ...theme.typography.caption,
      fontWeight: '500',
      color: theme.colors.text.secondary,
    },
  });
