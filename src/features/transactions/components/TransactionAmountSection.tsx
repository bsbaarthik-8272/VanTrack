import { StyleSheet, View } from 'react-native';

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
import { formatCurrency } from '../../../shared/utils';
import type { TransactionResponse } from '../types';

type TransactionAmountSectionProps = {
  transaction: TransactionResponse;
};

type CategoryIconProps = {
  width: number;
  height: number;
};

type CategoryIcon = (props: CategoryIconProps) => React.ReactNode;

const categoryIcons: Record<string, CategoryIcon> = {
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

const getCategoryIcon = (category?: string): CategoryIcon | undefined => {
  const normalizedCategory = category?.trim().toLowerCase();

  return normalizedCategory ? categoryIcons[normalizedCategory] : undefined;
};

const getTransactionType = (transactionType: string): 'INCOME' | 'EXPENSE' =>
  transactionType.toUpperCase() === 'INCOME' ? 'INCOME' : 'EXPENSE';

export const TransactionAmountSection = ({ transaction }: TransactionAmountSectionProps) => {
  const { theme } = useTheme();

  const transactionType = getTransactionType(transaction.transactionType);

  const isIncome = transactionType === 'INCOME';

  const amountColor = isIncome ? theme.colors.status.success : theme.colors.status.error;

  const amountPrefix = isIncome ? '+' : '-';
  const typeLabel = isIncome ? 'Income' : 'Expense';

  const CategoryIcon = getCategoryIcon(transaction.category);

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        {CategoryIcon ? (
          <CategoryIcon
            width={theme.dimensions.iconSize * 3.33}
            height={theme.dimensions.iconSize * 3.33}
          />
        ) : null}
      </View>

      <AppText
        variant="heading1"
        style={[
          styles.amount,
          {
            color: amountColor,
          },
        ]}
      >
        {amountPrefix} {formatCurrency(transaction.amount)}
      </AppText>

      <AppText variant="bodySmall" style={styles.type}>
        {typeLabel}
      </AppText>
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      width: '100%',
      height: 220,

      backgroundColor: theme.colors.surface,

      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,

      padding: theme.spacing.md,

      alignItems: 'center',
      justifyContent: 'center',

      gap: theme.spacing.sm,
    },

    iconContainer: {
      width: theme.dimensions.iconSize * 3.33,
      height: theme.dimensions.iconSize * 3.33,

      alignItems: 'center',
      justifyContent: 'center',
    },

    amount: {
      fontSize: 34,
      lineHeight: 41,
      fontWeight: '700',
    },

    type: {
      fontSize: 15,
      lineHeight: 18,
      fontWeight: '600',
      color: theme.colors.text.pageSubtitle,
    },
  });
