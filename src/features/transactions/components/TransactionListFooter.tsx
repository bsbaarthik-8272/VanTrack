import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../../shared/theme';
import { TransactionPagination } from './TransactionPagination';
import { TransactionSummary } from './TransactionSummary';

export interface TransactionListFooterProps {
  totalTransactions: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
  disabled?: boolean;
}

export const TransactionListFooter = ({
  totalTransactions,
  currentPage,
  pageSize,
  totalPages,
  onPrevious,
  onNext,
  disabled = false,
}: TransactionListFooterProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.border.default,
      backgroundColor: theme.colors.surface,
    },
  });

  return (
    <View style={styles.container}>
      <TransactionSummary
        totalTransactions={totalTransactions}
        currentPage={currentPage}
        pageSize={pageSize}
      />

      <TransactionPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPrevious={onPrevious}
        onNext={onNext}
        disabled={disabled}
      />
    </View>
  );
};
