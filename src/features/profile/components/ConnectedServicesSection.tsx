import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { useGmailConnectionQuery } from '../../gmail/hooks';
import { getGmailServiceStatus, getUnavailableServiceStatus } from '../utils';
import { ProfileMenuRow } from './ProfileMenuRow';
import { ServiceStatusBadge } from './ServiceStatusBadge';

type ConnectedServicesSectionProps = {
  onGmailPress: () => void;
};

export const ConnectedServicesSection = ({ onGmailPress }: ConnectedServicesSectionProps) => {
  const { theme } = useTheme();
  const gmailQuery = useGmailConnectionQuery();
  const gmailStatus = getGmailServiceStatus(
    gmailQuery.data,
    gmailQuery.isLoading,
    gmailQuery.isError,
  );
  const smsStatus = getUnavailableServiceStatus();
  const styles = StyleSheet.create({
    card: {
      height: 227,
      gap: theme.radius.card,
      padding: theme.spacing.sectionInset,
      borderRadius: theme.radius.xxl,
      ...theme.shadows.header,
    },
    title: {
      color: theme.colors.text.heading,
    },
    rows: {
      gap: theme.radius.lg,
    },
  });

  return (
    <AppCard style={styles.card}>
      <AppText accessibilityRole="header" variant="heading2" style={styles.title}>
        Connected Services
      </AppText>
      <View style={styles.rows}>
        <ProfileMenuRow
          icon="mail"
          label="Gmail Connection"
          onPress={onGmailPress}
          trailing={<ServiceStatusBadge status={gmailStatus} />}
          variant="service"
        />
        <ProfileMenuRow
          icon="sms"
          label="SMS Sync"
          trailing={<ServiceStatusBadge status={smsStatus} />}
          variant="service"
        />
      </View>
    </AppCard>
  );
};
