import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { getUnavailableServiceStatus } from '../utils';
import { ProfileMenuRow } from './ProfileMenuRow';
import { ServiceStatusBadge } from './ServiceStatusBadge';

export const ConnectedServicesSection = () => {
  const { theme } = useTheme();
  const status = getUnavailableServiceStatus();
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
          trailing={<ServiceStatusBadge status={status} />}
          variant="service"
        />
        <ProfileMenuRow
          icon="sms"
          label="SMS Sync"
          trailing={<ServiceStatusBadge status={status} />}
          variant="service"
        />
      </View>
    </AppCard>
  );
};
