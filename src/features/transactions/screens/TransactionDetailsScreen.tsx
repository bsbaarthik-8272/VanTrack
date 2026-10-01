import { type RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BackIcon } from '../../../assets/svg';
import {
  AppButton,
  AppErrorState,
  AppModal,
  AppScreen,
  AppText,
  LoadingScreen,
} from '../../../shared/components';
import { handleAppError, type UserFacingError } from '../../../shared/errors';
import { useTheme } from '../../../shared/theme';
import type { MainStackParamList } from '../../../shared/types/navigation';
import {
  TransactionAmountSection,
  TransactionInformationSection,
  TransactionMerchantSection,
} from '../components';
import { useDeleteTransactionMutation, useTransactionQuery } from '../hooks';

export const TransactionDetailsScreen = (): React.JSX.Element => {
  const { theme } = useTheme();

  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const route = useRoute<RouteProp<MainStackParamList, 'TransactionDetails'>>();

  const queryClient = useQueryClient();

  const { transactionId } = route.params;

  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteError, setDeleteError] = useState<UserFacingError | null>(null);

  const deleteTransactionMutation = useDeleteTransactionMutation();

  const {
    data: transaction,
    isLoading,
    isError,
    error,
    refetch,
  } = useTransactionQuery(transactionId);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleEdit = () => {
    navigation.navigate('EditTransaction', {
      transactionId,
    });
  };

  const handleDelete = () => {
    setDeleteError(null);
    setIsDeleteModalVisible(true);
  };

  const handleCancelDelete = () => {
    if (deleteTransactionMutation.isPending) {
      return;
    }

    setDeleteError(null);
    setIsDeleteModalVisible(false);
  };

  const handleDeleteConfirm = async () => {
    if (deleteTransactionMutation.isPending) {
      return;
    }

    setDeleteError(null);

    try {
      await deleteTransactionMutation.mutateAsync(transactionId);

      await queryClient.invalidateQueries({
        queryKey: ['transactions'],
      });

      setIsDeleteModalVisible(false);
      navigation.goBack();
    } catch (mutationError) {
      setDeleteError(handleAppError(mutationError).userFacing);
    }
  };

  const handleDeleteRetry = () => {
    void handleDeleteConfirm();
  };

  const handleRetry = () => {
    refetch().catch(() => undefined);
  };

  const styles = createStyles(theme);

  if (isLoading) {
    return <LoadingScreen testID="transaction-details-loading" />;
  }

  if (isError || !transaction) {
    const userFacingError = handleAppError(error).userFacing;

    return (
      <AppScreen>
        <AppErrorState error={userFacingError} onRetry={handleRetry} />
      </AppScreen>
    );
  }

  const isManualTransaction = transaction.source === 'MANUAL';

  return (
    <AppScreen style={styles.screen}>
      <View style={styles.container}>
        <View
          style={styles.header}
          accessible
          accessibilityRole="header"
          accessibilityLabel="Transaction Details"
        >
          <Pressable
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            onPress={handleBackPress}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            accessibilityHint="Returns to the previous screen"
          >
            <BackIcon width={22} height={18} />
          </Pressable>

          <AppText style={styles.headerTitle} numberOfLines={1}>
            Transaction Details
          </AppText>
        </View>

        <View style={styles.content}>
          <TransactionAmountSection transaction={transaction} />

          <TransactionMerchantSection transaction={transaction} />

          <TransactionInformationSection transaction={transaction} />
        </View>

        {isManualTransaction ? (
          <View style={styles.actions}>
            <AppButton
              variant="primary"
              onPress={handleEdit}
              accessibilityLabel="Edit transaction"
              style={styles.editButton}
            >
              Edit Transaction
            </AppButton>

            <AppButton
              variant="danger"
              onPress={handleDelete}
              accessibilityLabel="Delete transaction"
              style={styles.deleteButton}
              textStyle={styles.deleteButtonText}
            >
              Delete Transaction
            </AppButton>
          </View>
        ) : null}
      </View>

      <AppModal
        visible={isDeleteModalVisible}
        title="Delete Transaction"
        onClose={handleCancelDelete}
        testID="delete-transaction-modal"
      >
        {deleteError ? (
          <AppErrorState error={deleteError} onRetry={handleDeleteRetry} />
        ) : (
          <>
            <AppText variant="body" style={styles.deleteModalMessage}>
              Are you sure you want to delete this transaction?
            </AppText>

            <View style={styles.modalActions}>
              <View style={styles.cancelButton}>
                <AppButton
                  variant="secondary"
                  onPress={handleCancelDelete}
                  disabled={deleteTransactionMutation.isPending}
                  accessibilityLabel="Cancel delete"
                >
                  Cancel
                </AppButton>
              </View>

              <View style={styles.confirmButton}>
                <AppButton
                  variant="danger"
                  onPress={handleDeleteConfirm}
                  loading={deleteTransactionMutation.isPending}
                  accessibilityLabel="Confirm delete"
                >
                  Delete
                </AppButton>
              </View>
            </View>
          </>
        )}
      </AppModal>
    </AppScreen>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    screen: {
      backgroundColor: theme.colors.background,
      paddingTop: 0,
    },

    container: {
      flex: 1,
      width: '100%',
      gap: theme.spacing.md - theme.spacing.sm,
    },

    header: {
      width: '100%',
      height: 69,
      flexDirection: 'row',
      alignItems: 'center',
    },

    backButton: {
      width: 46,
      height: 46,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      ...theme.shadows.sm,
    },

    backButtonPressed: {
      opacity: 0.7,
    },

    headerTitle: {
      ...theme.typography.pageTitle,
      color: theme.colors.text.heading,
      marginLeft: theme.spacing.sm,
      flex: 1,
      minWidth: 0,
    },

    content: {
      width: '100%',
      flex: 1,
      gap: theme.spacing.md,
    },

    actions: {
      width: '100%',
      gap: theme.spacing.md,
    },

    editButton: {
      height: 52,
      borderRadius: theme.radius.lg,
    },

    deleteButton: {
      height: 52,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.status.error,
    },

    deleteButtonText: {
      color: theme.colors.status.error,
    },

    deleteModalMessage: {
      color: theme.colors.text.secondary,
      marginBottom: theme.spacing.lg,
    },

    modalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: theme.spacing.sm,
    },

    cancelButton: {
      flex: 1,
    },

    confirmButton: {
      flex: 1,
    },
  });
