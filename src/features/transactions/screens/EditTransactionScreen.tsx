import { type RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppErrorState, AppScreen, LoadingScreen } from '../../../shared/components';
import { handleAppError, type UserFacingError } from '../../../shared/errors';
import { useTheme } from '../../../shared/theme';
import type { MainStackParamList } from '../../../shared/types/navigation';
import { TransactionForm, TransactionsHeader } from '../components';
import { useTransactionQuery, useUpdateTransactionMutation } from '../hooks';
import type { EditTransactionFormSchema } from '../validation';

export const EditTransactionScreen = (): React.JSX.Element => {
  const route = useRoute<RouteProp<MainStackParamList, 'EditTransaction'>>();

  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const updateTransactionMutation = useUpdateTransactionMutation();

  const [submitError, setSubmitError] = useState<UserFacingError | null>(null);

  const { theme } = useTheme();

  const { transactionId } = route.params;

  const {
    data: transaction,
    isLoading,
    isError,
    error,
    refetch,
  } = useTransactionQuery(transactionId);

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

  const handleSubmit = async (values: EditTransactionFormSchema) => {
    setSubmitError(null);

    try {
      await updateTransactionMutation.mutateAsync({
        transactionId,
        request: {
          amount: Number(values.amount),
          merchant: values.merchant,
          category: values.category,
          transactionType: values.transactionType,
          transactionDate: values.transactionDate,
        },
      });
      navigation.goBack();
    } catch (mutationError) {
      setSubmitError(handleAppError(mutationError).userFacing);
    }
  };

  if (isLoading) {
    return <LoadingScreen testID="edit-transaction-loading" />;
  }

  if (isError || !transaction) {
    const userFacingError = handleAppError(error).userFacing;

    return (
      <AppScreen>
        <AppErrorState
          error={userFacingError}
          onRetry={() => {
            void refetch();
          }}
        />
      </AppScreen>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TransactionsHeader
          title="Edit Transaction"
          subtitle="Update your income or expense entry"
          onBackPress={() => navigation.goBack()}
        />
      </View>
      <View style={styles.formContainer}>
        <TransactionForm
          mode="edit"
          defaultValues={{
            amount: String(transaction.amount),
            merchant: transaction.merchant,
            category: transaction.category,
            transactionType: transaction.transactionType === 'INCOME' ? 'INCOME' : 'EXPENSE',
            transactionDate: transaction.transactionDate,
          }}
          submitting={updateTransactionMutation.isPending}
          errorMessage={submitError?.message}
          onSubmit={handleSubmit}
        />
      </View>
    </View>
  );
};
