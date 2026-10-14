import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard, AppFeedback, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { ReportDateRange, ReportDateRangePreset } from '../types';
import { ReportDateRangePicker } from './ReportDateRangePicker';

const FILTER_MESSAGE_DURATION = 5000;

export interface ReportFiltersProps {
  dateRange: ReportDateRange;
  dateRangePreset: ReportDateRangePreset;
  onDateRangeChange: (dateRange: ReportDateRange, preset: ReportDateRangePreset) => void;
  onCategoryPress?: () => void;
  onTypePress?: () => void;
  onPaymentMethodPress?: () => void;
}

interface FilterItemProps {
  label: string;
  accessibilityLabel?: string;
  accessibilityValue?: string;
  onPress?: () => void;
  equalWidth?: boolean;
  flexible?: boolean;
}

const FilterItem = ({
  label,
  accessibilityLabel,
  accessibilityValue,
  onPress,
  equalWidth = false,
  flexible = false,
}: FilterItemProps) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ?? `${label}${accessibilityValue ? `, ${accessibilityValue}` : ''}`
      }
      style={({ pressed }) => [
        styles.filterItem,
        equalWidth && styles.equalWidthFilterItem,
        flexible && styles.flexibleFilterItem,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.filterContent}>
        <AppText variant="caption" style={styles.filterLabel} numberOfLines={1}>
          {label}
        </AppText>
        <AppText variant="caption" style={styles.chevron}>
          ▼
        </AppText>
      </View>
    </Pressable>
  );
};

export const ReportFilters = ({
  dateRange,
  dateRangePreset,
  onDateRangeChange,
  onCategoryPress,
  onTypePress,
  onPaymentMethodPress,
}: ReportFiltersProps) => {
  const { theme } = useTheme();
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [unavailableFilterMessage, setUnavailableFilterMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!unavailableFilterMessage) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setUnavailableFilterMessage(null);
    }, FILTER_MESSAGE_DURATION);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [unavailableFilterMessage]);

  const styles = createStyles(theme);

  const dateRangeLabel =
    dateRange.startDate && dateRange.endDate
      ? `${dayjs(dateRange.startDate).format('DD MMM')} – ${dayjs(dateRange.endDate).format(
          'DD MMM YYYY',
        )}`
      : 'Select range';

  const handleUnavailableFilterPress = (filterName: string, onPress?: () => void) => {
    setUnavailableFilterMessage(
      `${filterName} filter is static for now and will be implemented soon.`,
    );
    onPress?.();
  };

  return (
    <AppCard testID="report-filters">
      <View style={styles.container}>
        <AppText variant="sectionLabel" style={styles.title}>
          Filters
        </AppText>

        <View style={styles.row}>
          <FilterItem
            label={dateRangeLabel}
            accessibilityLabel={`Date Range, ${dateRangeLabel}`}
            flexible
            onPress={() => setIsDateRangeOpen((previous) => !previous)}
          />
          <FilterItem
            label="Category"
            accessibilityValue="All"
            onPress={() => handleUnavailableFilterPress('Category', onCategoryPress)}
          />
          <FilterItem
            label="Type"
            accessibilityValue="All"
            onPress={() => handleUnavailableFilterPress('Type', onTypePress)}
          />
        </View>

        {isDateRangeOpen ? (
          <ReportDateRangePicker
            value={dateRange}
            preset={dateRangePreset}
            onChange={onDateRangeChange}
            onClose={() => setIsDateRangeOpen(false)}
          />
        ) : null}

        <View style={styles.row}>
          <FilterItem
            label="Payment Method"
            accessibilityValue="All"
            onPress={() => handleUnavailableFilterPress('Payment Method', onPaymentMethodPress)}
          />
        </View>
        {unavailableFilterMessage ? (
          <AppFeedback
            testID="report-filter-coming-soon"
            variant="info"
            title="Coming soon"
            message={unavailableFilterMessage}
          />
        ) : null}
      </View>
    </AppCard>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      gap: theme.spacing.sm + theme.spacing.xs / 2,
    },
    title: {
      color: theme.colors.text.pageTitle,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm + theme.spacing.xs / 2,
    },
    filterItem: {
      minHeight: theme.dimensions.filterHeight + theme.spacing.xs,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs + theme.spacing.xs / 2,
      paddingHorizontal: theme.spacing.md - theme.spacing.xs,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
    },
    equalWidthFilterItem: {
      flex: 1,
      minWidth: 0,
    },
    flexibleFilterItem: {
      flex: 1,
      minWidth: 0,
    },
    filterContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs + theme.spacing.xs / 2,
    },
    filterLabel: {
      color: theme.colors.text.pageTitle,
      fontWeight: '600',
      lineHeight: 15,
    },
    chevron: {
      color: theme.colors.disabled,
      fontSize: theme.typography.caption.fontSize - 2,
      fontWeight: '700',
      lineHeight: theme.typography.caption.lineHeight - 4,
    },
  });
