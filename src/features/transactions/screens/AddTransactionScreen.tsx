import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../../shared/theme';
import type { MainStackParamList } from '../../../shared/types/navigation';
import { ANALYTICS_QUERY_KEYS } from '../../analytics/hooks/queryKeys';
import { transactionsApi } from '../api';
import { TransactionForm, TransactionsHeader } from '../components';
import type { TransactionFormValues } from '../components/TransactionForm';
import { TRANSACTION_SEARCH_QUERY_KEY, TRANSACTIONS_QUERY_KEY } from '../hooks';
import type { CreateTransactionRequest } from '../types';

type AddTransactionNavigationProp = NativeStackNavigationProp<MainStackParamList>;

export const AddTransactionScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<AddTransactionNavigationProp>();
  const queryClient = useQueryClient();

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      paddingHorizontal: theme.spacing.sm,
      paddingTop: theme.spacing.xl,
    },

    formContainer: {
      flex: 1,
    },

    content: {
      paddingHorizontal: theme.spacing.lg,
    },
  });

  const handleSubmit = async (values: TransactionFormValues) => {
    if (submitting) {
      return;
    }

    setSubmitting(true);
    setErrorMessage(undefined);

    try {
      const request: CreateTransactionRequest = {
        amount: Number(values.amount),
        merchant: values.merchant.trim(),
        category: values.category,
        transactionType: values.transactionType,
        source: 'MANUAL',
        transactionDate: values.transactionDate,
      };

      await transactionsApi.createTransaction(request);

      await queryClient.invalidateQueries({
        queryKey: TRANSACTION_SEARCH_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: TRANSACTIONS_QUERY_KEY,
      });
      await queryClient.invalidateQueries({
        queryKey: ['dashboard'],
      });
      await queryClient.invalidateQueries({
        queryKey: ANALYTICS_QUERY_KEYS.all,
      });

      navigation.goBack();
    } catch {
      setErrorMessage('Unable to add transaction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TransactionsHeader
          title="Add Transaction"
          subtitle="Create a new income or expense entry"
          onBackPress={() => navigation.goBack()}
        />
      </View>

      <View style={styles.formContainer}>
        <TransactionForm
          mode="create"
          onSubmit={handleSubmit}
          submitting={submitting}
          errorMessage={errorMessage}
        />
      </View>
    </View>
  );
};
