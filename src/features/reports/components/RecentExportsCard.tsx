import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type ExportStatus = 'Ready' | 'Processing';

interface RecentExport {
  id: string;
  fileName: string;
  dateLabel: string;
  status: ExportStatus;
}

export interface RecentExportsCardProps {
  exports?: RecentExport[];
}

const DEFAULT_EXPORTS: RecentExport[] = [
  {
    id: 'july-pdf',
    fileName: 'July 2026.pdf',
    dateLabel: 'Today • 1:24 PM',
    status: 'Ready',
  },
  {
    id: 'june-csv',
    fileName: 'June 2026.csv',
    dateLabel: 'Yesterday • 9:10 AM',
    status: 'Ready',
  },
  {
    id: 'may-pdf',
    fileName: 'May 2026.pdf',
    dateLabel: '2 days ago • 6:15 PM',
    status: 'Processing',
  },
];

export const RecentExportsCard = ({ exports = DEFAULT_EXPORTS }: RecentExportsCardProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      gap: theme.spacing.sm,
    },

    row: {
      minHeight: theme.dimensions.filterHeight + theme.spacing.md + theme.spacing.xs,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm + theme.spacing.xs / 2,
      padding: theme.spacing.sm + theme.spacing.xs,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.surfaceMuted,
    },

    fileDetails: {
      flex: 1,
      gap: theme.spacing.xs / 2,
    },

    fileName: {
      color: theme.colors.text.pageTitle,
      fontWeight: '600',
      lineHeight: theme.typography.sectionLabel.lineHeight,
    },

    dateLabel: {
      color: theme.colors.text.pageSubtitle,
      fontSize: theme.typography.caption.fontSize - 1,
      lineHeight: theme.typography.caption.lineHeight - 3,
    },

    status: {
      minWidth: theme.spacing.xxl * 2 + theme.spacing.xs / 2,
      minHeight: theme.spacing.lg + theme.spacing.xs / 2,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radius.full,
    },

    statusText: {
      fontWeight: '600',
      textAlign: 'center',
    },

    processing: {
      color: theme.colors.primary,
    },

    ready: {
      backgroundColor: theme.colors.surface,
    },

    readyText: {
      color: theme.colors.status.success,
    },

    title: {
      color: theme.colors.text.pageTitle,
    },
  });

  return (
    <AppCard testID="recent-exports-card">
      <View style={styles.container}>
        <AppText variant="sectionLabel" style={styles.title}>
          Recent Exports
        </AppText>

        {exports.map((item) => (
          <View key={item.id} style={styles.row}>
            <View style={styles.fileDetails}>
              <AppText variant="sectionLabel" style={styles.fileName}>
                {item.fileName}
              </AppText>

              <AppText variant="caption" style={styles.dateLabel}>
                {item.dateLabel}
              </AppText>
            </View>

            <View style={[styles.status, item.status === 'Ready' ? styles.ready : null]}>
              <AppText
                variant="caption"
                style={[
                  styles.statusText,
                  item.status === 'Ready' ? styles.readyText : styles.processing,
                ]}
              >
                {item.status}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </AppCard>
  );
};
