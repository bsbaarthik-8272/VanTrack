import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type ProfileHeaderProps = {
  initial: string;
};

export const ProfileHeader = ({ initial }: ProfileHeaderProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      height: 70,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      color: theme.colors.text.pageTitle,
    },
    subtitle: {
      marginTop: theme.spacing.xs,
      color: theme.colors.text.pageSubtitle,
    },
    initialAvatar: {
      width: theme.dimensions.dashboardAvatarSize,
      height: theme.dimensions.dashboardAvatarSize,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceMuted,
    },
    initial: {
      color: theme.colors.primary,
      fontWeight: '700',
    },
  });

  return (
    <View style={styles.container}>
      <View>
        <AppText accessibilityRole="header" variant="pageTitle" style={styles.title}>
          Profile
        </AppText>
        <AppText variant="body" style={styles.subtitle}>
          Manage your account &amp; preferences
        </AppText>
      </View>
      <View
        accessible
        accessibilityLabel={`Profile initial ${initial}`}
        style={styles.initialAvatar}
      >
        <AppText variant="body" style={styles.initial}>
          {initial}
        </AppText>
      </View>
    </View>
  );
};
