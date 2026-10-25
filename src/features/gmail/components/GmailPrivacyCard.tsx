import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

/** Feature-local privacy card using only claims supported by the Gmail integration contract. */
export const GmailPrivacyCard = () => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    card: {
      height: 201,
      borderWidth: 0,
      borderRadius: theme.radius.xxl,
      padding: theme.spacing.lg,
      elevation: 4,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.06,
      shadowRadius: 35,
    },
    iconBackground: {
      alignItems: 'center',
      backgroundColor: '#EEF4FF',
      borderRadius: theme.radius.md,
      height: 54,
      justifyContent: 'center',
      width: 54,
    },
    icon: { color: theme.colors.text.primary, fontSize: 26, lineHeight: 31 },
    title: {
      color: theme.colors.text.primary,
      fontSize: 22,
      fontWeight: '700',
      lineHeight: 27,
    },
    copy: {
      color: theme.colors.text.secondary,
      fontSize: 16,
      lineHeight: 27,
      marginTop: theme.spacing.lg - theme.spacing.xs,
    },
    row: { flexDirection: 'row' },
    titleColumn: { flex: 1, marginLeft: theme.spacing.lg - theme.spacing.xs / 2 },
  });

  return (
    <AppCard elevation="none" style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconBackground}>
          <AppText accessible={false} style={styles.icon}>
            {'\u{1F512}'}
          </AppText>
        </View>
        <View style={styles.titleColumn}>
          <AppText style={styles.title}>Your Privacy Matters</AppText>
          <AppText style={styles.copy}>
            VanTrack requests Gmail read-only access to identify supported bank alerts. Relevant
            alert data may be processed to create transactions.
          </AppText>
        </View>
      </View>
    </AppCard>
  );
};
