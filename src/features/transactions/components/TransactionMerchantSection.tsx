import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { TransactionResponse } from '../types';

type TransactionMerchantSectionProps = {
  transaction: TransactionResponse;
};

export const TransactionMerchantSection = ({ transaction }: TransactionMerchantSectionProps) => {
  const { theme } = useTheme();

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <AppText variant="label" style={styles.category}>
        {transaction.category}
      </AppText>

      <AppText variant="heading2" style={styles.merchant}>
        {transaction.merchant}
      </AppText>

      <AppText variant="caption" style={styles.merchantLabel}>
        Merchant: {transaction.merchant}
      </AppText>
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      width: '100%',
      height: 112,

      backgroundColor: theme.colors.surface,

      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,

      padding: theme.spacing.md,

      justifyContent: 'flex-start',

      gap: 10,
    },

    category: {
      color: theme.colors.primary,
      fontSize: 14,
      lineHeight: 17,
      fontWeight: '600',
    },

    merchant: {
      color: theme.colors.text.heading,
      fontSize: 24,
      lineHeight: 29,
      fontWeight: '700',
    },

    merchantLabel: {
      color: theme.colors.text.pageSubtitle,
      fontSize: 13,
      lineHeight: 16,
      fontWeight: '500',
    },
  });
