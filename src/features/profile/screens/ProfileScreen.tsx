import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { AppErrorState, AppScreen } from '../../../shared/components';
import { handleAppError } from '../../../shared/errors/errorHandler';
import { useTheme } from '../../../shared/theme';
import type { ProfileStackParamList } from '../../../shared/types/navigation';
import {
  ConnectedServicesSection,
  FinancialOverview,
  LogoutButton,
  ProfileHeader,
  ProfileMenuSection,
  ProfileSummaryCard,
} from '../components';
import type { ProfileMenuItem } from '../components/ProfileMenuSection';
import { useProfileFinancialOverview } from '../hooks';
import { getProfileDisplayName, getProfileEmail, getProfileInitial } from '../utils';

const accountItems = [
  { icon: 'person', label: 'Personal Information' },
  { icon: 'tune', label: 'Preferences' },
  { icon: 'lock', label: 'Security' },
] as const;

type ProfileNavigation = NativeStackNavigationProp<ProfileStackParamList, 'ProfileHome'>;

export const ProfileScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<ProfileNavigation>();
  const { monthlyBudget, spent, remaining, profileQuery, dashboardQuery } =
    useProfileFinancialOverview();
  const profile = profileQuery.data;
  const appItems: ProfileMenuItem[] = [
    {
      icon: 'category',
      label: 'Manage Categories',
      onPress: () => navigation.navigate('Categories'),
    },
    { icon: 'notifications', label: 'Notifications' },
    { icon: 'help', label: 'Help & Support' },
    { icon: 'info', label: 'About VanTrack' },
  ];

  const styles = StyleSheet.create({
    content: {
      gap: theme.spacing.sectionGap,
      paddingBottom: theme.spacing.lg,
    },
    feedback: {
      marginVertical: theme.spacing.sm,
    },
    logout: {
      gap: theme.spacing.sm,
    },
  });

  return (
    <AppScreen
      scrollable
      style={{
        backgroundColor: theme.colors.backgroundSubtle,
        padding: theme.spacing.lg,
      }}
      contentContainerStyle={styles.content}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            accessibilityLabel="Refresh profile"
            onRefresh={() => {
              profileQuery.refetch();
              dashboardQuery.refetch();
            }}
            refreshing={profileQuery.isRefetching || dashboardQuery.isRefetching}
          />
        ),
      }}
    >
      <ProfileHeader initial={getProfileInitial(profile)} />

      {profileQuery.isError && !profile ? (
        <View style={styles.feedback}>
          <AppErrorState
            error={handleAppError(profileQuery.error).userFacing}
            onRetry={() => {
              profileQuery.refetch();
            }}
            title="Unable to load profile"
          />
        </View>
      ) : null}

      <ProfileSummaryCard
        email={getProfileEmail(profile)}
        initial={getProfileInitial(profile)}
        name={getProfileDisplayName(profile)}
      />

      <FinancialOverview
        currency={profile?.currency}
        data={{ monthlyBudget, spent, remaining }}
        isError={dashboardQuery.isError}
        isLoading={dashboardQuery.isLoading}
      />

      <ProfileMenuSection items={[...accountItems]} title="Account" />
      <ConnectedServicesSection onGmailPress={() => navigation.navigate('GmailConnection')} />
      <ProfileMenuSection items={[...appItems]} title="App" />

      <View style={styles.logout}>
        <LogoutButton />
      </View>
    </AppScreen>
  );
};
