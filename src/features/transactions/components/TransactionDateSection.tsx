import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { TransactionResponse } from '../types';
import { TransactionCard } from './TransactionCard';

export type TransactionDateSectionProps = {
  title: string;
  transactions: TransactionResponse[];
};

export const TransactionDateSection = ({ title, transactions }: TransactionDateSectionProps) => {
  const { theme } = useTheme();

  const styles = createStyles(theme);

  if (transactions.length === 0) {
    return null;
  }

  const showRelativeDate = title === 'Earlier';

  return (
    <View style={styles.container}>
      <AppText variant="heading3" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>

      <View style={styles.transactionList}>
        {transactions.map((transaction) => (
          <TransactionCard
            key={transaction.id}
            transaction={transaction}
            showRelativeDate={showRelativeDate}
          />
        ))}
      </View>
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      width: '100%',
      gap: theme.spacing.sm,
    },

    title: {
      color: theme.colors.text.primary,
    },

    transactionList: {
      width: '100%',
      gap: theme.spacing.sm,
    },
  });
