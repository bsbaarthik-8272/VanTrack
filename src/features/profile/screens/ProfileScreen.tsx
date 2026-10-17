import { RefreshControl, StyleSheet, View } from 'react-native';

import { AppErrorState, AppScreen } from '../../../shared/components';
import { handleAppError } from '../../../shared/errors/errorHandler';
import { useTheme } from '../../../shared/theme';
import {
  ConnectedServicesSection,
  FinancialOverview,
  LogoutButton,
  ProfileHeader,
  ProfileMenuSection,
  ProfileSummaryCard,
} from '../components';
import { useProfileFinancialOverview } from '../hooks';
import { getProfileDisplayName, getProfileEmail, getProfileInitial } from '../utils';

const accountItems = [
  { icon: 'person', label: 'Personal Information' },
  { icon: 'tune', label: 'Preferences' },
  { icon: 'lock', label: 'Security' },
] as const;

const appItems = [
  { icon: 'category', label: 'Manage Categories' },
  { icon: 'notifications', label: 'Notifications' },
  { icon: 'help', label: 'Help & Support' },
  { icon: 'info', label: 'About VanTrack' },
] as const;

export const ProfileScreen = () => {
  const { theme } = useTheme();
  const { monthlyBudget, spent, remaining, profileQuery, dashboardQuery } =
    useProfileFinancialOverview();
  const profile = profileQuery.data;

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
              void profileQuery.refetch();
              void dashboardQuery.refetch();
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
              void profileQuery.refetch();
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
      <ConnectedServicesSection />
      <ProfileMenuSection items={[...appItems]} title="App" />

      <View style={styles.logout}>
        <LogoutButton />
      </View>
    </AppScreen>
  );
};
