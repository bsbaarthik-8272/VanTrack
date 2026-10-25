import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppFeedback, type AppFeedbackVariant } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { useGmailConnectionQuery, useGmailOAuthCompletionQuery } from '../hooks';
import { GMAIL_OAUTH_COMPLETION_QUERY_KEY } from '../hooks/queryKeys';
import type { GmailOAuthCompletion } from '../types';

type GmailFeedback = {
  title: string;
  message: string;
  variant: AppFeedbackVariant;
};

const FEEDBACK_DURATION_MS = 4000;

/**
 * Displays an OAuth completion outcome above the authenticated navigation tree.
 * Android delivers a deep link to the app activity, not a particular screen.
 */
export const GmailOAuthCompletionFeedback = (): React.JSX.Element | null => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const completionQuery = useGmailOAuthCompletionQuery();
  const connectionQuery = useGmailConnectionQuery();
  const [feedback, setFeedback] = useState<GmailFeedback | null>(null);
  const presentedCompletion = useRef<GmailOAuthCompletion | null>(null);

  useEffect(() => {
    const completion = completionQuery.data;

    if (!completion) {
      presentedCompletion.current = null;
      return;
    }

    if (presentedCompletion.current === completion) return;

    if (completion.result === 'success' && connectionQuery.data?.connected !== true) {
      // A deep-link success is not proof of a connection. Wait for the
      // backend-confirmed status refreshed by the completion listener.
      return;
    }

    presentedCompletion.current = completion;

    if (completion.result === 'cancelled') {
      setFeedback({
        title: 'Authorization cancelled',
        message: 'Gmail authorization was cancelled. Your connection has not changed.',
        variant: 'warning',
      });
      return;
    }

    if (completion.result === 'failed') {
      setFeedback({
        title: 'Authorization failed',
        message: 'Gmail authorization could not be completed. Please try again.',
        variant: 'error',
      });
      return;
    }

    setFeedback({
      title: 'Gmail connected',
      message: 'Gmail is connected. You can import supported bank-alert emails now.',
      variant: 'success',
    });
  }, [completionQuery.data, connectionQuery.data?.connected]);

  useEffect(() => {
    if (!feedback) return;

    const timeoutId = setTimeout(() => {
      setFeedback(null);
      queryClient.setQueryData(GMAIL_OAUTH_COMPLETION_QUERY_KEY, null);
    }, FEEDBACK_DURATION_MS);

    return () => clearTimeout(timeoutId);
  }, [feedback, queryClient]);

  if (!feedback) return null;

  const styles = StyleSheet.create({
    overlay: {
      alignItems: 'center',
      elevation: 100,
      left: theme.spacing.md,
      position: 'absolute',
      right: theme.spacing.md,
      top: insets.top + theme.spacing.lg,
      zIndex: 100,
    },
    feedback: {
      maxWidth: 320,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      width: '100%',
    },
  });

  return (
    <View pointerEvents="none" style={styles.overlay}>
      <AppFeedback
        message={feedback.message}
        style={styles.feedback}
        title={feedback.title}
        variant={feedback.variant}
      />
    </View>
  );
};
