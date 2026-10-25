import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { GmailConnectionStatus, GmailImportResponse } from '../types';

type StatusPresentation = {
  label: string;
  accessibilityLabel: string;
  backgroundColor: string;
  color: string;
};

const getStatusPresentation = (
  status: GmailConnectionStatus,
  colors: ReturnType<typeof useTheme>['theme']['colors'],
): StatusPresentation => {
  if (status.requiresReauthorization) {
    return {
      label: 'Reconnect required',
      accessibilityLabel: 'Gmail needs to be reconnected',
      backgroundColor: colors.status.infoSurface,
      color: colors.status.info,
    };
  }

  if (status.connected) {
    return {
      label: 'Connected',
      accessibilityLabel: 'Gmail is connected',
      backgroundColor: colors.status.successSurface,
      color: colors.status.success,
    };
  }

  return {
    label: 'Not connected',
    accessibilityLabel: 'Gmail is not connected',
    // The supplied Gmail design has an error surface not represented by a shared token.
    backgroundColor: '#FEE2E2',
    color: colors.status.error,
  };
};

type GmailConnectionStatusCardProps = {
  status: GmailConnectionStatus;
  latestImport: GmailImportResponse | null;
};

const formatSyncTime = (timestamp: string | null): string => {
  if (!timestamp) return 'Not imported yet';

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) return 'Not available';

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

/** Shows only durable Gmail status data and the result of the current import, when available. */
export const GmailConnectionStatusCard = ({
  status,
  latestImport,
}: GmailConnectionStatusCardProps) => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    card: {
      minHeight: 261,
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
    // Keep each metric row evenly spaced while allowing the card to grow.
    rows: { marginTop: theme.spacing.xs - 1 },
    row: {
      alignItems: 'center',
      flexDirection: 'row',
      height: 47,
      justifyContent: 'space-between',
    },
    firstRow: { height: 55 },
    borderedRow: { borderTopColor: theme.colors.border.subtle, borderTopWidth: 1 },
    label: { color: theme.colors.text.primary, fontSize: 16, lineHeight: 19 },
    email: { flex: 1, marginRight: theme.spacing.sm },
    value: { color: theme.colors.text.primary, fontSize: 16, lineHeight: 19, textAlign: 'right' },
    badge: {
      alignItems: 'center',
      borderRadius: 999,
      justifyContent: 'center',
      minHeight: 28,
      paddingHorizontal: theme.spacing.md - theme.spacing.xs / 2,
    },
    badgeText: { fontSize: 13, fontWeight: '700', lineHeight: 16 },
  });
  const connection = getStatusPresentation(status, theme.colors);
  const statusLabel =
    status.connected && status.emailAddress ? status.emailAddress : 'Gmail Status';
  const importedEmails = latestImport ? String(latestImport.newMessagesImported) : 'Not available';
  const transactionsCreated = latestImport
    ? String(latestImport.transactionsCreated)
    : 'Not available';

  return (
    <AppCard elevation="none" style={styles.card}>
      <AppText style={styles.heading}>Connection Status</AppText>
      <View style={styles.rows}>
        <View style={[styles.row, styles.firstRow]}>
          <AppText numberOfLines={1} style={[styles.label, styles.email]}>
            {statusLabel}
          </AppText>
          <View
            accessibilityLabel={connection.accessibilityLabel}
            style={[styles.badge, { backgroundColor: connection.backgroundColor }]}
          >
            <AppText style={[styles.badgeText, { color: connection.color }]}>
              {connection.label}
            </AppText>
          </View>
        </View>
        <StatusRow
          label="Last Sync"
          value={formatSyncTime(status.lastSuccessfulSyncAt)}
          styles={styles}
        />
        <StatusRow label="Imported Emails" value={importedEmails} styles={styles} />
        <StatusRow label="Transactions Created" value={transactionsCreated} styles={styles} />
      </View>
    </AppCard>
  );
};

const StatusRow = ({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: ReturnType<typeof StyleSheet.create>;
}) => (
  <View style={[styles.row, styles.borderedRow]}>
    <AppText style={styles.label}>{label}</AppText>
    <AppText style={styles.value}>{value}</AppText>
  </View>
);
