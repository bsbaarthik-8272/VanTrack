import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { TransactionResponse } from '../types';

export type TransactionInformationSectionProps = {
  transaction: TransactionResponse;
};

const formatDate = (transactionDate: string): string => {
  const date = new Date(transactionDate);

  if (Number.isNaN(date.getTime())) {
    return transactionDate;
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const formatTime = (transactionDate: string): string => {
  const date = new Date(transactionDate);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};

type InformationRowProps = {
  label: string;
  value: string;
};

const InformationRow = ({ label, value }: InformationRowProps) => {
  const { theme } = useTheme();

  const styles = createRowStyles(theme);

  return (
    <View style={styles.row}>
      <AppText variant="caption" style={styles.label}>
        {label}
      </AppText>

      <AppText variant="bodySmall" style={styles.value}>
        {value}
      </AppText>
    </View>
  );
};

export const TransactionInformationSection = ({
  transaction,
}: TransactionInformationSectionProps) => {
  const { theme } = useTheme();

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <InformationRow label="Merchant" value={transaction.merchant} />

      <InformationRow label="Category" value={transaction.category} />

      <InformationRow label="Date" value={formatDate(transaction.transactionDate)} />

      <InformationRow label="Time" value={formatTime(transaction.transactionDate)} />

      <InformationRow label="Source" value={transaction.source} />
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      boxSizing: 'border-box',

      width: '100%',
      height: 268,

      backgroundColor: theme.colors.surface,

      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,

      padding: theme.spacing.md,

      gap: theme.spacing.sm,
    },
  });

const createRowStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    row: {
      width: '100%',
      height: 44,

      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    label: {
      color: theme.colors.text.pageSubtitle,

      fontSize: 13,
      lineHeight: 16,
      fontWeight: '500',
    },

    value: {
      color: theme.colors.text.heading,

      fontSize: 14,
      lineHeight: 17,
      fontWeight: '600',

      textAlign: 'right',
    },
  });
