import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components/text';
import { useTheme } from '../../../shared/theme';

export interface TransactionSummaryProps {
  totalTransactions: number;
  currentPage: number;
  pageSize: number;
}

export const TransactionSummary = ({
  totalTransactions,
  currentPage,
  pageSize,
}: TransactionSummaryProps) => {
  const { theme } = useTheme();

  const start = totalTransactions === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const end = Math.min(currentPage * pageSize, totalTransactions);

  const styles = StyleSheet.create({
    container: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },

    text: {
      color: theme.colors.text.secondary,
    },
  });

  return (
    <View style={styles.container}>
      <AppText variant="bodySmall" accessibilityRole="text" style={styles.text}>
        {totalTransactions === 0
          ? 'No transactions'
          : `Showing ${start}-${end} of ${totalTransactions} transactions`}
      </AppText>
    </View>
  );
};
