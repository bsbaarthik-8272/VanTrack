import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import { ProfileIcon } from '../../../assets/svg';
import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type ProfileSummaryCardProps = {
  initial: string;
  name: string;
  email: string | null;
  accountStatus?: string;
};

export const ProfileSummaryCard = ({
  initial,
  name,
  email,
  accountStatus,
}: ProfileSummaryCardProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    card: {
      height: 284,
      alignItems: 'center',
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.lg,
      borderRadius: theme.radius.xxl,
      ...theme.shadows.header,
    },
    avatar: {
      width: 90,
      height: 90,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
    },
    name: {
      marginTop: theme.spacing.md,
      color: theme.colors.text.heading,
      textAlign: 'center',
    },
    email: {
      marginTop: theme.spacing.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
    missingEmailIcon: {
      color: theme.colors.text.secondary,
      fontSize: 20,
      lineHeight: 20,
    },
    status: {
      minWidth: 141,
      height: 36,
      marginTop: theme.radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
      backgroundColor: `${theme.colors.primary}1A`,
    },
    statusText: {
      color: theme.colors.primary,
      fontWeight: '700',
    },
  });

  return (
    <AppCard accessible accessibilityLabel={`Profile summary for ${name}`} style={styles.card}>
      <LinearGradient
        accessible
        accessibilityLabel={`Profile avatar for ${initial}`}
        colors={[theme.colors.primary, '#4F7EF7']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.avatar}
      >
        <ProfileIcon color={theme.colors.text.inverse} height={42} width={42} />
      </LinearGradient>
      <AppText variant="heading1" style={styles.name}>
        {name}
      </AppText>
      {email ? (
        <AppText style={styles.email}>{email}</AppText>
      ) : (
        <View accessible accessibilityLabel="Email unavailable">
          <Text style={styles.missingEmailIcon}>📧</Text>
        </View>
      )}
      {accountStatus ? (
        <View style={styles.status}>
          <AppText variant="bodySmall" style={styles.statusText}>
            {accountStatus}
          </AppText>
        </View>
      ) : null}
    </AppCard>
  );
};
