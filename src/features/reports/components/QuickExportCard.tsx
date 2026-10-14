import { StyleSheet, View } from 'react-native';

import { AppButton, AppCard, AppIcon, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { ReportExportFormat } from '../types';

export interface QuickExportCardProps {
  selectedFormat: ReportExportFormat | null;
  onFormatSelect: (format: ReportExportFormat) => void;
  disabled?: boolean;
}

export const QuickExportCard = ({
  selectedFormat,
  onFormatSelect,
  disabled = false,
}: QuickExportCardProps) => {
  const { theme } = useTheme();

  const exportActions = [
    {
      format: 'pdf' as const,
      title: 'Export as PDF',
      description: 'Generate a printable monthly report',
      accessibilityLabel: 'Select report format PDF',
      testID: 'quick-export-pdf',
    },
    {
      format: 'csv' as const,
      title: 'Export as CSV',
      description: 'Download transaction data for spreadsheets',
      accessibilityLabel: 'Select report format CSV',
      testID: 'quick-export-csv',
    },
  ];

  const styles = StyleSheet.create({
    container: {
      gap: theme.spacing.sm,
    },

    title: {
      color: theme.colors.text.heading,
    },

    actions: {
      gap: theme.spacing.sm,
    },

    action: {
      width: '100%',
      minHeight: 68,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: theme.spacing.sm + theme.spacing.xs,
      paddingHorizontal: theme.spacing.cardInset,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.radius.card,
    },

    highlightedAction: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },

    regularAction: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border.subtle,
    },

    actionContent: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },

    iconContainer: {
      width: theme.dimensions.iconSize + theme.spacing.md + theme.spacing.xs / 2,
      height: theme.dimensions.iconSize + theme.spacing.md + theme.spacing.xs / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
    },

    highlightedIconContainer: {
      backgroundColor: 'rgba(255, 255, 255, 0.18)',
    },

    regularIconContainer: {
      backgroundColor: theme.colors.surfaceMuted,
    },

    actionText: {
      flex: 1,
      gap: theme.spacing.xs / 2,
    },

    highlightedTitle: {
      color: theme.colors.text.inverse,
      fontWeight: '600',
    },

    regularTitle: {
      color: theme.colors.text.pageTitle,
      fontWeight: '600',
    },

    highlightedDescription: {
      color: theme.colors.text.inverse,
      opacity: 0.85,
    },

    regularDescription: {
      color: theme.colors.text.pageSubtitle,
    },
  });

  return (
    <AppCard testID="quick-export-card">
      <View style={styles.container}>
        <AppText variant="sectionLabel" accessibilityRole="header" style={styles.title}>
          Quick Export
        </AppText>

        <View style={styles.actions}>
          {exportActions.map((action) => {
            const isSelected = selectedFormat === action.format;

            return (
              <AppButton
                key={action.format}
                testID={action.testID}
                style={[
                  styles.action,
                  isSelected ? styles.highlightedAction : styles.regularAction,
                ]}
                onPress={() => onFormatSelect(action.format)}
                accessibilityLabel={action.accessibilityLabel}
                accessibilityState={{ selected: isSelected }}
                disabled={disabled}
              >
                <View style={styles.actionContent}>
                  <View
                    style={[
                      styles.iconContainer,
                      isSelected ? styles.highlightedIconContainer : styles.regularIconContainer,
                    ]}
                  >
                    <AppIcon
                      name="receipt"
                      size={theme.dimensions.iconSize}
                      color={isSelected ? theme.colors.text.inverse : theme.colors.primary}
                    />
                  </View>

                  <View style={styles.actionText}>
                    <AppText
                      variant="label"
                      style={isSelected ? styles.highlightedTitle : styles.regularTitle}
                    >
                      {action.title}
                    </AppText>

                    <AppText
                      variant="caption"
                      style={isSelected ? styles.highlightedDescription : styles.regularDescription}
                    >
                      {action.description}
                    </AppText>
                  </View>
                </View>

                <AppIcon
                  name="arrowUpRight"
                  size={theme.dimensions.iconSize}
                  color={isSelected ? theme.colors.text.inverse : theme.colors.disabled}
                />
              </AppButton>
            );
          })}
        </View>
      </View>
    </AppCard>
  );
};
