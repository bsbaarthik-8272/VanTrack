import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { ConnectedServiceStatus } from '../utils';

type ServiceStatusBadgeProps = {
  status: ConnectedServiceStatus;
};

export const ServiceStatusBadge = ({ status }: ServiceStatusBadgeProps) => {
  const { theme } = useTheme();
  const colors = (() => {
    switch (status.state) {
      case 'connected':
        return {
          backgroundColor: theme.colors.status.successSurface,
          color: theme.colors.status.success,
        };
      case 'enabled':
        return {
          backgroundColor: theme.colors.status.infoSurface,
          color: theme.colors.status.info,
        };
      default:
        return {
          backgroundColor: theme.colors.surfaceMuted,
          color: theme.colors.text.secondary,
        };
    }
  })();

  const styles = StyleSheet.create({
    badge: {
      height: 28,
      paddingHorizontal: theme.radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
      backgroundColor: colors.backgroundColor,
    },
    label: {
      color: colors.color,
    },
  });

  return (
    <View accessible accessibilityLabel={`Service status: ${status.label}`} style={styles.badge}>
      <AppText numberOfLines={1} variant="sectionLabel" style={styles.label}>
        {status.label}
      </AppText>
    </View>
  );
};
