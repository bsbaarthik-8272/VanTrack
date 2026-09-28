import { StyleSheet, View } from 'react-native';

import { AppButton } from '../../../shared/components/buttons';
import { AppText } from '../../../shared/components/text';
import { useTheme } from '../../../shared/theme';

export interface TransactionPaginationProps {
  currentPage: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
  disabled?: boolean;
}

export const TransactionPagination = ({
  currentPage,
  totalPages,
  onPrevious,
  onNext,
  disabled = false,
}: TransactionPaginationProps) => {
  const { theme } = useTheme();

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
    },

    button: {
      minWidth: theme.dimensions.buttonHeight,
    },

    page: {
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });

  if (totalPages <= 1) {
    return null;
  }

  return (
    <View style={styles.container}>
      <AppButton
        variant="outline"
        disabled={disabled || !hasPrevious}
        onPress={onPrevious}
        accessibilityLabel="Go to previous page"
        style={styles.button}
      >
        Previous
      </AppButton>

      <AppText variant="bodySmall" accessibilityRole="text" style={styles.page}>
        Page {currentPage} of {totalPages}
      </AppText>

      <AppButton
        variant="outline"
        disabled={disabled || !hasNext}
        onPress={onNext}
        accessibilityLabel="Go to next page"
        style={styles.button}
      >
        Next
      </AppButton>
    </View>
  );
};
