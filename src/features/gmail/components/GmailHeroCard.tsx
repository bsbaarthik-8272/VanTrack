import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type GmailHeroCardProps = {
  isConnected: boolean;
  requiresReauthorization: boolean;
};

/** Feature-local hero card matching the supplied Gmail Connection frame. */
export const GmailHeroCard = ({ isConnected, requiresReauthorization }: GmailHeroCardProps) => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    card: {
      height: 282,
      alignItems: 'center',
      borderWidth: 0,
      borderRadius: theme.radius.xxl,
      paddingTop: theme.spacing.lg,
      paddingHorizontal: theme.spacing.sectionInset,
      // The supplied 10px/35px shadow does not exist in the shared shadow scale.
      elevation: 4,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.06,
      shadowRadius: 35,
    },
    iconBackground: {
      width: 88,
      height: 88,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
      // #EEF4FF is supplied by the Gmail frame and differs from shared surfaceMuted.
      backgroundColor: '#EEF4FF',
    },
    icon: {
      fontSize: 42,
      lineHeight: 51,
      color: theme.colors.text.primary,
    },
    title: {
      marginTop: theme.spacing.md + theme.spacing.xs / 2,
      color: theme.colors.text.primary,
      fontSize: 28,
      fontWeight: '700',
      lineHeight: 34,
      textAlign: 'center',
    },
    description: {
      marginTop: theme.spacing.md - theme.spacing.xs / 4,
      color: theme.colors.text.secondary,
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 27,
      textAlign: 'center',
    },
  });

  const title = requiresReauthorization
    ? 'Reconnect your Gmail'
    : isConnected
      ? 'Your Gmail is connected'
      : 'Connect your Gmail';
  const description = requiresReauthorization
    ? 'Reconnect Gmail to continue importing supported bank transaction alerts.'
    : isConnected
      ? 'Your Gmail account is ready to import supported bank transaction alerts.'
      : 'Securely connect your Gmail account to import supported bank transaction alerts.';

  return (
    <AppCard accessible accessibilityLabel={title} elevation="none" style={styles.card}>
      <View style={styles.iconBackground}>
        <AppText accessible={false} style={styles.icon}>
          {'\u{1F4E7}'}
        </AppText>
      </View>
      <AppText style={styles.title}>{title}</AppText>
      <AppText style={styles.description}>{description}</AppText>
    </AppCard>
  );
};
