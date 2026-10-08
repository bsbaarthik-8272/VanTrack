import { Pressable, StyleSheet, View } from 'react-native';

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
import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { formatTransactionCategory, formatTransactionMerchant } from '../../transactions/utils';
import type { TransactionResponse } from '../types';

type RecentTransactionsProps = {
  transactions?: TransactionResponse[];
  currency?: string;
  onViewAll?: () => void;
};

const formatCurrency = (value: number, currency?: string): string => {
  if (!currency) {
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(Math.abs(value));
  } catch {
    return Math.abs(value).toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }
};

const getTransactionType = (transactionType: string): 'income' | 'expense' => {
  return transactionType.toUpperCase() === 'INCOME' ? 'income' : 'expense';
};

const formatTransactionDate = (date: string): string => {
  const transactionDate = new Date(date);

  if (Number.isNaN(transactionDate.getTime())) {
    return date;
  }

  const now = new Date();

  const isToday =
    transactionDate.getFullYear() === now.getFullYear() &&
    transactionDate.getMonth() === now.getMonth() &&
    transactionDate.getDate() === now.getDate();

  if (isToday) {
    return transactionDate.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const isYesterday =
    transactionDate.getFullYear() === yesterday.getFullYear() &&
    transactionDate.getMonth() === yesterday.getMonth() &&
    transactionDate.getDate() === yesterday.getDate();

  if (isYesterday) {
    return 'Yesterday';
  }

  return transactionDate.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
  });
};

type CategoryIcon =
  | 'food'
  | 'salary'
  | 'travel'
  | 'shopping'
  | 'groceries'
  | 'entertainment'
  | 'health'
  | 'bills'
  | 'utility'
  | 'home'
  | 'fitness'
  | 'insurance';

const getCategoryIcon = (category?: string): CategoryIcon => {
  const normalizedCategory = category?.trim().toLowerCase();

  if (normalizedCategory === 'food') {
    return 'food';
  }

  if (normalizedCategory === 'salary') {
    return 'salary';
  }

  if (normalizedCategory === 'travel') {
    return 'travel';
  }

  if (normalizedCategory === 'groceries' || normalizedCategory === 'grocery') {
    return 'groceries';
  }

  if (normalizedCategory === 'entertainment') {
    return 'entertainment';
  }

  if (normalizedCategory === 'health') {
    return 'health';
  }

  if (normalizedCategory === 'bills' || normalizedCategory === 'bill') {
    return 'bills';
  }

  if (normalizedCategory === 'utility' || normalizedCategory === 'utilities') {
    return 'utility';
  }

  if (normalizedCategory === 'home' || normalizedCategory === 'house') {
    return 'home';
  }

  if (normalizedCategory === 'fitness') {
    return 'fitness';
  }

  if (normalizedCategory === 'insurance') {
    return 'insurance';
  }

  return 'shopping';
};

type TransactionIconProps = {
  category?: string;
};

const TransactionIcon = ({ category }: TransactionIconProps) => {
  const icon = getCategoryIcon(category);

  const styles = StyleSheet.create({
    iconContainer: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  if (icon === 'food') {
    return (
      <View style={styles.iconContainer}>
        <FoodIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'salary') {
    return (
      <View style={styles.iconContainer}>
        <SalaryIcon width={30} height={30} />
      </View>
    );
  }

  if (icon === 'travel') {
    return (
      <View style={styles.iconContainer}>
        <TravelIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'groceries') {
    return (
      <View style={styles.iconContainer}>
        <GroceriesIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'entertainment') {
    return (
      <View style={styles.iconContainer}>
        <EntertainmentIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'health') {
    return (
      <View style={styles.iconContainer}>
        <HealthIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'bills') {
    return (
      <View style={styles.iconContainer}>
        <BillsIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'utility') {
    return (
      <View style={styles.iconContainer}>
        <UtilityIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'home') {
    return (
      <View style={styles.iconContainer}>
        <HomeTransactionIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'fitness') {
    return (
      <View style={styles.iconContainer}>
        <FitnessIcon width={34} height={34} />
      </View>
    );
  }

  if (icon === 'insurance') {
    return (
      <View style={styles.iconContainer}>
        <InsuranceIcon width={34} height={34} />
      </View>
    );
  }

  return (
    <View style={styles.iconContainer}>
      <ShoppingIcon width={34} height={34} />
    </View>
  );
};

type TransactionRowProps = {
  transaction: TransactionResponse;
  currency?: string;
};

const TransactionRow = ({ transaction, currency }: TransactionRowProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    row: {
      width: '100%',
      minHeight: 66,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing.sm + theme.spacing.xs,
      gap: theme.spacing.sm,
      backgroundColor: '#F8FAFC',
      borderWidth: 1,
      borderColor: '#E3EBF5',
      borderRadius: 18,
    },

    left: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },

    icon: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },

    details: {
      flex: 1,
      minWidth: 0,
      gap: 2,
    },

    merchant: {
      ...theme.typography.body,
      fontWeight: '600',
      color: theme.colors.text.primary,
    },

    meta: {
      ...theme.typography.caption,
      color: '#66758D',
    },

    right: {
      width: 110,
      alignItems: 'flex-end',
      justifyContent: 'flex-end',
      gap: 2,
    },

    amount: {
      ...theme.typography.body,
      fontWeight: '700',
      textAlign: 'right',
    },

    expenseAmount: {
      color: '#EB4033',
    },

    incomeAmount: {
      color: '#26A161',
    },

    type: {
      ...theme.typography.caption,
      fontWeight: '500',
      color: '#66758D',
      textAlign: 'right',
    },
  });

  const type = getTransactionType(transaction.transactionType);
  const isIncome = type === 'income';

  const amount = formatCurrency(transaction.amount, currency);

  const amountPrefix = isIncome ? '+ ' : '- ';
  const typeLabel = isIncome ? 'Income' : 'Expense';

  const transactionDate = formatTransactionDate(transaction.transactionDate);
  const merchantLabel = formatTransactionMerchant(transaction.merchant);
  const categoryLabel = formatTransactionCategory(transaction.category);

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${merchantLabel}. ${categoryLabel}. ${transactionDate}. ${typeLabel} ${amount}.`}
    >
      <View style={styles.left}>
        <View style={styles.icon}>
          <TransactionIcon category={transaction.category} />
        </View>

        <View style={styles.details}>
          <AppText style={styles.merchant} numberOfLines={1}>
            {merchantLabel}
          </AppText>

          <AppText style={styles.meta} numberOfLines={1}>
            {categoryLabel} • {transactionDate}
          </AppText>
        </View>
      </View>

      <View style={styles.right}>
        <AppText
          style={[styles.amount, isIncome ? styles.incomeAmount : styles.expenseAmount]}
          numberOfLines={1}
        >
          {amountPrefix}
          {amount}
        </AppText>

        <AppText style={styles.type}>{typeLabel}</AppText>
      </View>
    </View>
  );
};

export const RecentTransactions = ({
  transactions = [],
  currency,
  onViewAll,
}: RecentTransactionsProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#E3EBF5',
      borderRadius: 20,
    },

    title: {
      ...theme.typography.bodySmall,
      fontWeight: '600',
      color: theme.colors.text.primary,
    },

    transactionList: {
      width: '100%',
      gap: theme.spacing.sm,
    },

    emptyContainer: {
      width: '100%',
      minHeight: 66,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.sm,
      backgroundColor: '#F8FAFC',
      borderWidth: 1,
      borderColor: '#E3EBF5',
      borderRadius: 18,
    },

    emptyText: {
      ...theme.typography.caption,
      color: '#66758D',
    },

    viewAll: {
      alignSelf: 'flex-start',
      paddingVertical: theme.spacing.xs,
    },

    viewAllText: {
      ...theme.typography.bodySmall,
      fontWeight: '600',
      color: '#2563EE',
    },
  });

  /*
   * Dashboard API already returns the recent transactions.
   *
   * We display a maximum of four because the Figma design
   * contains four transaction rows before "View all".
   */
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
    .slice(0, 4);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`Recent Transactions. ${recentTransactions.length} transactions shown.`}
    >
      <AppText style={styles.title}>Recent Transactions</AppText>

      <View style={styles.transactionList}>
        {recentTransactions.length > 0 ? (
          recentTransactions.map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} currency={currency} />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <AppText style={styles.emptyText}>No recent transactions</AppText>
          </View>
        )}
      </View>

      <Pressable
        style={styles.viewAll}
        onPress={onViewAll}
        accessibilityRole="button"
        accessibilityLabel="View all transactions"
      >
        <AppText style={styles.viewAllText}>View all →</AppText>
      </Pressable>
    </View>
  );
};
