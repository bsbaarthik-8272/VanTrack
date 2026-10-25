import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

/** Feature-local FAQ card with the confirmed Gmail connection and disconnect behavior. */
export const GmailFaqCard = () => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    card: {
      height: 315,
      borderWidth: 0,
      borderRadius: theme.radius.xxl,
      padding: theme.spacing.lg,
      elevation: 4,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.06,
      shadowRadius: 35,
    },
    heading: {
      color: theme.colors.text.primary,
      fontSize: 22,
      fontWeight: '700',
      lineHeight: 27,
    },
    question: {
      color: theme.colors.text.primary,
      fontSize: 17,
      fontWeight: '700',
      lineHeight: 21,
    },
    answer: { color: theme.colors.text.secondary, fontSize: 16, lineHeight: 26 },
    firstQuestion: { marginTop: theme.spacing.xxl + theme.spacing.xs / 4 },
    firstAnswer: { marginTop: theme.spacing.sm + 1 },
    divider: {
      backgroundColor: theme.colors.border.subtle,
      height: 1,
      marginTop: theme.spacing.md - theme.spacing.xs / 2,
      width: '100%',
    },
    secondQuestion: { marginTop: theme.spacing.md - 1 },
    secondAnswer: { marginTop: theme.spacing.sm + 1 },
  });

  return (
    <AppCard elevation="none" style={styles.card}>
      <AppText style={styles.heading}>Frequently Asked Questions</AppText>
      <AppText style={[styles.question, styles.firstQuestion]}>
        Why do we need Gmail access?
      </AppText>
      <AppText style={[styles.answer, styles.firstAnswer]}>
        To securely identify bank transaction alerts and create transactions.
      </AppText>
      <View style={styles.divider} />
      <AppText style={[styles.question, styles.secondQuestion]}>Can I disconnect later?</AppText>
      <AppText style={[styles.answer, styles.secondAnswer]}>
        Yes. You can disconnect your Gmail account from VanTrack anytime.
      </AppText>
    </AppCard>
  );
};
