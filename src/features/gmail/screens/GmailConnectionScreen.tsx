import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppButton,
  AppErrorState,
  AppFeedback,
  type AppFeedbackVariant,
  AppLoader,
  AppModal,
  AppScreen,
  AppText,
} from '../../../shared/components';
import { handleAppError } from '../../../shared/errors';
import { useTheme } from '../../../shared/theme';
import type { ProfileStackParamList } from '../../../shared/types/navigation';
import {
  GmailBenefitsCard,
  GmailConnectionHeader,
  GmailConnectionStatusCard,
  GmailFaqCard,
  GmailHeroCard,
  GmailPrivacyCard,
} from '../components';
import {
  useGmailAuthorizationMutation,
  useGmailConnectionQuery,
  useGmailDisconnectMutation,
  useGmailImportMutation,
} from '../hooks';
import { GMAIL_OAUTH_COMPLETION_QUERY_KEY } from '../hooks/queryKeys';
import type { GmailImportResponse } from '../types';

type GmailNavigation = NativeStackNavigationProp<ProfileStackParamList, 'GmailConnection'>;

type GmailFeedback = {
  title: string;
  message: string;
  variant: AppFeedbackVariant;
};

const GMAIL_FEEDBACK_DURATION_MS = 4000;

const importSummaryMessage = (result: GmailImportResponse): string => {
  const summary = `Scanned ${result.emailsScanned} email${result.emailsScanned === 1 ? '' : 's'}. Created ${result.transactionsCreated} transaction${result.transactionsCreated === 1 ? '' : 's'}.`;

  return result.processingFailures > 0
    ? `${summary} Some emails could not be processed. Please try again.`
    : summary;
};

const getRetryAfterSeconds = (error: unknown): number | undefined => {
  const details = handleAppError(error).error.details;

  if (typeof details !== 'object' || details === null) return undefined;

  const retryAfterSeconds = (details as Record<string, unknown>).retryAfterSeconds;

  return typeof retryAfterSeconds === 'number' && retryAfterSeconds > 0
    ? retryAfterSeconds
    : undefined;
};

export const GmailConnectionScreen = (): React.JSX.Element => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const navigation = useNavigation<GmailNavigation>();
  const connectionQuery = useGmailConnectionQuery();
  const authorizationMutation = useGmailAuthorizationMutation();
  const importMutation = useGmailImportMutation();
  const disconnectMutation = useGmailDisconnectMutation();
  const [disconnectVisible, setDisconnectVisible] = useState(false);
  const [feedback, setFeedback] = useState<GmailFeedback | null>(null);
  const [importResult, setImportResult] = useState<GmailImportResponse | null>(null);
  const [importRetryUntil, setImportRetryUntil] = useState<number | null>(null);
  const authorizationInFlight = useRef(false);
  const importInFlight = useRef(false);
  const disconnectInFlight = useRef(false);
  const styles = createStyles(theme, insets.top);

  const status = connectionQuery.data;
  const isConnected = status?.connected === true;
  const needsReauthorization = status?.requiresReauthorization === true;
  const canImport = isConnected && !needsReauthorization;
  const needsInitialImport = canImport && status?.lastSuccessfulSyncAt === null;
  const isImportRetryDeferred = importRetryUntil !== null && importRetryUntil > Date.now();

  useEffect(() => {
    if (!feedback) return;

    const timeoutId = setTimeout(() => setFeedback(null), GMAIL_FEEDBACK_DURATION_MS);

    return () => clearTimeout(timeoutId);
  }, [feedback]);

  useEffect(() => {
    if (importRetryUntil === null) return;

    const remainingMilliseconds = importRetryUntil - Date.now();

    if (remainingMilliseconds <= 0) {
      setImportRetryUntil(null);
      return;
    }

    const timeoutId = setTimeout(() => setImportRetryUntil(null), remainingMilliseconds);

    return () => clearTimeout(timeoutId);
  }, [importRetryUntil]);

  useEffect(() => {
    if (!connectionQuery.isError) return;

    setFeedback({
      title: 'Gmail status could not refresh',
      message: status
        ? 'Showing the last confirmed Gmail status. Pull down to try refreshing again.'
        : 'Check your connection and try again.',
      variant: 'warning',
    });
  }, [connectionQuery.isError, connectionQuery.errorUpdatedAt, status]);

  const handleAuthorize = async () => {
    if (authorizationInFlight.current || authorizationMutation.isPending) return;

    authorizationInFlight.current = true;
    setFeedback(null);
    queryClient.setQueryData(GMAIL_OAUTH_COMPLETION_QUERY_KEY, null);

    try {
      await authorizationMutation.mutateAsync();
      setFeedback({
        title: 'Authorization started',
        message: 'Continue in your browser. VanTrack will refresh the connection after you return.',
        variant: 'info',
      });
    } catch (error) {
      setFeedback({
        title: 'Unable to start authorization',
        message: handleAppError(error).userFacing.message,
        variant: 'error',
      });
    } finally {
      authorizationInFlight.current = false;
    }
  };

  const handleImport = async () => {
    if (importInFlight.current || importMutation.isPending || isImportRetryDeferred) return;

    importInFlight.current = true;
    setFeedback(null);

    try {
      const result = await importMutation.mutateAsync();
      setImportResult(result);
      setFeedback({
        title: result.processingFailures > 0 ? 'Import finished with warnings' : 'Import complete',
        message: importSummaryMessage(result),
        variant: result.processingFailures > 0 ? 'warning' : 'success',
      });
    } catch (error) {
      const handledError = handleAppError(error);
      const retryAfterSeconds = getRetryAfterSeconds(error);

      if (handledError.error.code === 'GMAIL_IMPORT_IN_PROGRESS') {
        setImportRetryUntil(Date.now() + GMAIL_FEEDBACK_DURATION_MS);
        setFeedback({
          title: 'Import already running',
          message: 'A Gmail import is already in progress.',
          variant: 'warning',
        });
      } else if (handledError.error.code === 'GMAIL_RATE_LIMITED') {
        if (retryAfterSeconds !== undefined) {
          setImportRetryUntil(Date.now() + retryAfterSeconds * 1000);
        }
        setFeedback({
          title: 'Gmail import delayed',
          message: handledError.error.message,
          variant: 'warning',
        });
      } else if (handledError.error.code === 'GMAIL_OAUTH_PROVIDER_FAILURE') {
        setFeedback({
          title: 'Gmail service unavailable',
          message: 'Gmail is temporarily unavailable. Please try importing again shortly.',
          variant: 'error',
        });
      } else if (handledError.error.code === 'GMAIL_REAUTHORIZATION_REQUIRED') {
        await connectionQuery.refetch();
        setFeedback({
          title: 'Reconnect Gmail',
          message: 'Gmail authorization has expired. Reconnect Gmail before importing again.',
          variant: 'warning',
        });
      } else if (
        handledError.error.code === 'TIMEOUT' ||
        handledError.error.code === 'NETWORK_ERROR' ||
        handledError.error.code === 'REQUEST_CANCELLED'
      ) {
        setFeedback({
          title: 'Import status unknown',
          message:
            'Unable to confirm whether the import finished. Check the latest status before trying again.',
          variant: 'warning',
        });
        connectionQuery.refetch().catch(() => undefined);
      } else {
        setFeedback({
          title: 'Import failed',
          message: handledError.userFacing.message,
          variant: 'error',
        });
      }
    } finally {
      importInFlight.current = false;
    }
  };

  const handleDisconnect = async () => {
    if (disconnectInFlight.current || disconnectMutation.isPending) return;

    disconnectInFlight.current = true;
    setFeedback(null);

    try {
      await disconnectMutation.mutateAsync();
      setDisconnectVisible(false);
      setImportResult(null);
      setFeedback({
        title: 'Gmail disconnected',
        message: 'Your Gmail connection was removed from VanTrack.',
        variant: 'success',
      });
    } catch (error) {
      setFeedback({
        title: 'Disconnect failed',
        message: handleAppError(error).userFacing.message,
        variant: 'error',
      });
    } finally {
      disconnectInFlight.current = false;
    }
  };

  return (
    <AppScreen
      scrollable
      style={styles.screen}
      contentContainerStyle={styles.content}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            accessibilityLabel="Refresh Gmail connection status"
            onRefresh={() => {
              connectionQuery.refetch();
            }}
            refreshing={connectionQuery.isRefetching}
          />
        ),
      }}
      overlay={
        feedback && !(disconnectVisible && feedback.title === 'Disconnect failed') ? (
          <View pointerEvents="none" style={styles.feedbackOverlay}>
            <AppFeedback
              message={feedback.message}
              style={styles.feedback}
              title={feedback.title}
              variant={feedback.variant}
            />
          </View>
        ) : null
      }
    >
      <GmailConnectionHeader onBackPress={() => navigation.goBack()} />

      {connectionQuery.isLoading && !status ? (
        <AppLoader message="Checking Gmail status..." />
      ) : null}

      {connectionQuery.isError && !status ? (
        <AppErrorState
          error={handleAppError(connectionQuery.error).userFacing}
          onRetry={() => {
            connectionQuery.refetch();
          }}
          title="Unable to check Gmail status"
        />
      ) : null}

      {status ? (
        <>
          <GmailHeroCard isConnected={isConnected} requiresReauthorization={needsReauthorization} />

          <GmailBenefitsCard />

          <GmailConnectionStatusCard latestImport={importResult} status={status} />

          <View style={styles.actions}>
            {canImport ? (
              <>
                {needsInitialImport ? (
                  <AppText style={styles.initialImportHint}>
                    Imports eligible emails from the beginning of this calendar month up to when you
                    start the import.
                  </AppText>
                ) : null}
                <AppButton
                  accessibilityLabel={
                    needsInitialImport ? 'Import Gmail this month' : 'Import Gmail emails'
                  }
                  disabled={disconnectMutation.isPending || isImportRetryDeferred}
                  loading={importMutation.isPending}
                  onPress={handleImport}
                  style={styles.primaryAction}
                >
                  {needsInitialImport ? 'Import this month' : 'Import emails'}
                </AppButton>
                {importMutation.isPending ? (
                  <AppLoader message="Importing Gmail emails. This may take a few minutes." />
                ) : null}
                <AppButton
                  accessibilityLabel="Disconnect Gmail from VanTrack"
                  disabled={importMutation.isPending}
                  onPress={() => setDisconnectVisible(true)}
                  variant="outline"
                >
                  Disconnect Gmail from VanTrack
                </AppButton>
              </>
            ) : needsReauthorization ? (
              <>
                <AppButton
                  accessibilityLabel="Reconnect Gmail"
                  disabled={disconnectMutation.isPending}
                  loading={authorizationMutation.isPending}
                  onPress={handleAuthorize}
                  style={styles.primaryAction}
                >
                  Reconnect Gmail
                </AppButton>
                <AppButton
                  accessibilityLabel="Disconnect Gmail from VanTrack"
                  disabled={authorizationMutation.isPending}
                  onPress={() => setDisconnectVisible(true)}
                  variant="outline"
                >
                  Disconnect Gmail from VanTrack
                </AppButton>
              </>
            ) : (
              <AppButton
                accessibilityLabel={
                  needsReauthorization ? 'Reconnect Gmail' : 'Continue with Google'
                }
                disabled={disconnectMutation.isPending}
                loading={authorizationMutation.isPending}
                onPress={handleAuthorize}
                style={styles.primaryAction}
              >
                {needsReauthorization ? 'Reconnect Gmail' : 'Continue with Google'}
              </AppButton>
            )}
          </View>

          <GmailPrivacyCard />
          <GmailFaqCard />
        </>
      ) : null}

      <AppModal
        onClose={() => {
          if (!disconnectMutation.isPending) setDisconnectVisible(false);
        }}
        title="Disconnect Gmail?"
        visible={disconnectVisible}
      >
        {feedback?.title === 'Disconnect failed' ? (
          <AppFeedback
            message={feedback.message}
            style={styles.modalFeedback}
            title={feedback.title}
            variant={feedback.variant}
          />
        ) : null}
        <AppText style={styles.modalMessage}>
          This removes your Gmail connection from VanTrack. Previously imported messages and
          transactions remain. Google authorization stays active and can be removed in your Google
          Account settings.
        </AppText>
        <View style={styles.modalActions}>
          <View style={styles.modalAction}>
            <AppButton
              disabled={disconnectMutation.isPending}
              onPress={() => setDisconnectVisible(false)}
              variant="secondary"
            >
              Cancel
            </AppButton>
          </View>
          <View style={styles.modalAction}>
            <AppButton
              loading={disconnectMutation.isPending}
              onPress={handleDisconnect}
              variant="danger"
            >
              Disconnect
            </AppButton>
          </View>
        </View>
      </AppModal>
    </AppScreen>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme'], topInset: number) =>
  StyleSheet.create({
    screen: { backgroundColor: theme.colors.backgroundSubtle, padding: theme.spacing.md },
    content: {
      gap: theme.spacing.sectionGap,
      paddingBottom: theme.spacing.xxl + theme.dimensions.tabBarHeight,
    },
    actions: { gap: theme.spacing.sm },
    initialImportHint: { color: theme.colors.text.secondary, lineHeight: 22 },
    primaryAction: { borderRadius: theme.radius.lg, minHeight: 56 },
    feedbackOverlay: {
      alignItems: 'center',
      elevation: 100,
      left: theme.spacing.md,
      position: 'absolute',
      right: theme.spacing.md,
      top: topInset + theme.spacing.lg,
      zIndex: 100,
    },
    modalFeedback: { marginBottom: theme.spacing.md },
    feedback: {
      // Keep feedback as a compact toast instead of allowing it to resemble
      // a full-width notification panel.
      maxWidth: 320,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      width: '100%',
    },
    modalMessage: { color: theme.colors.text.secondary, marginBottom: theme.spacing.lg },
    modalActions: { flexDirection: 'row', gap: theme.spacing.sm },
    modalAction: { flex: 1 },
  });
