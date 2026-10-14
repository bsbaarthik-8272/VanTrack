import dayjs from 'dayjs';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import UIDatePicker, {
  type DateType,
  useDefaultStyles as useDatePickerDefaultStyles,
} from 'react-native-ui-datepicker';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import type { ReportDateRange, ReportDateRangePreset } from '../types';

export interface ReportDateRangePickerProps {
  value: ReportDateRange;
  preset: ReportDateRangePreset;
  onChange: (dateRange: ReportDateRange, preset: ReportDateRangePreset) => void;
  onClose: () => void;
}

const DATE_FORMAT = 'YYYY-MM-DD';

const formatDisplayDate = (value: string | null): string => {
  if (!value) {
    return 'Not selected';
  }

  return dayjs(value).format('DD MMM YYYY');
};

const getThisMonthRange = (): ReportDateRange => ({
  startDate: dayjs().startOf('month').format(DATE_FORMAT),
  endDate: dayjs().endOf('month').format(DATE_FORMAT),
});

const getLastMonthRange = (): ReportDateRange => {
  const lastMonth = dayjs().subtract(1, 'month');

  return {
    startDate: lastMonth.startOf('month').format(DATE_FORMAT),
    endDate: lastMonth.endOf('month').format(DATE_FORMAT),
  };
};

const toPickerDate = (value: string | null): Date | undefined =>
  value ? dayjs(value).toDate() : undefined;

export const ReportDateRangePicker = ({
  value,
  preset,
  onChange,
  onClose,
}: ReportDateRangePickerProps) => {
  const { theme } = useTheme();

  const [draftStartDate, setDraftStartDate] = useState<Date | undefined>(() =>
    toPickerDate(value.startDate),
  );

  const [draftEndDate, setDraftEndDate] = useState<Date | undefined>(() =>
    toPickerDate(value.endDate),
  );

  const defaultStyles = useDatePickerDefaultStyles('light');

  const datePickerStyles = {
    ...defaultStyles,
    day_label: { color: theme.colors.text.primary },
    month_label: { color: theme.colors.text.primary },
    year_label: { color: theme.colors.text.primary },
    month_selector_label: {
      color: theme.colors.text.heading,
      fontWeight: '600' as const,
    },
    year_selector_label: {
      color: theme.colors.text.heading,
      fontWeight: '600' as const,
    },
    weekday_label: { color: theme.colors.text.secondary },
    selected: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
    },
    selected_label: { color: theme.colors.text.inverse },
    today: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.primary,
      borderWidth: 1,
      borderRadius: theme.radius.md,
    },
    today_label: {
      color: theme.colors.primary,
      fontWeight: '600' as const,
    },
    outside_label: { color: theme.colors.text.secondary },
    disabled_label: {
      color: theme.colors.text.secondary,
      opacity: 0.4,
    },
    selected_month: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    selected_month_label: { color: theme.colors.text.inverse },
    selected_year: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    selected_year_label: { color: theme.colors.text.inverse },
  };

  const handlePresetChange = (nextPreset: ReportDateRangePreset) => {
    if (nextPreset === 'thisMonth') {
      const range = getThisMonthRange();

      setDraftStartDate(toPickerDate(range.startDate));
      setDraftEndDate(toPickerDate(range.endDate));
      onChange(range, 'thisMonth');
      return;
    }

    if (nextPreset === 'lastMonth') {
      const range = getLastMonthRange();

      setDraftStartDate(toPickerDate(range.startDate));
      setDraftEndDate(toPickerDate(range.endDate));
      onChange(range, 'lastMonth');
      return;
    }

    // Keep the current dates as a starting point for custom selection.
    onChange(
      {
        startDate: value.startDate,
        endDate: value.endDate,
      },
      'custom',
    );
  };

  const handleDateChange = ({
    startDate,
    endDate,
  }: {
    startDate?: DateType;
    endDate?: DateType;
  }) => {
    setDraftStartDate(startDate ? dayjs(startDate).toDate() : undefined);

    setDraftEndDate(endDate ? dayjs(endDate).toDate() : undefined);
  };

  const handleDone = () => {
    if (!draftStartDate) {
      return;
    }

    const startDate = dayjs(draftStartDate).format(DATE_FORMAT);
    const endDate = dayjs(draftEndDate ?? draftStartDate).format(DATE_FORMAT);

    if (dayjs(startDate).isAfter(dayjs(endDate), 'day')) {
      return;
    }

    onChange({ startDate, endDate }, 'custom');
    onClose();
  };

  const selectedRangeText =
    draftStartDate && draftEndDate
      ? `${formatDisplayDate(
          dayjs(draftStartDate).format(DATE_FORMAT),
        )} – ${formatDisplayDate(dayjs(draftEndDate).format(DATE_FORMAT))}`
      : draftStartDate
        ? `Start date: ${formatDisplayDate(dayjs(draftStartDate).format(DATE_FORMAT))}`
        : 'Select a start date';

  const styles = StyleSheet.create({
    container: {
      marginTop: theme.spacing.sm,
      padding: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,
      backgroundColor: theme.colors.surface,
    },
    presetRow: {
      flexDirection: 'row',
      gap: theme.spacing.xs,
      marginBottom: theme.spacing.sm,
    },
    presetButton: {
      flex: 1,
      minHeight: 40,
      paddingHorizontal: theme.spacing.xs,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      borderRadius: theme.radius.full,
      justifyContent: 'center',
      alignItems: 'center',
    },
    presetButtonSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    presetText: {
      color: theme.colors.text.primary,
      fontWeight: '600',
      textAlign: 'center',
    },
    presetTextSelected: {
      color: theme.colors.text.inverse,
    },
    selectedRange: {
      marginBottom: theme.spacing.sm,
      color: theme.colors.text.secondary,
    },
    calendar: {
      width: '100%',
      backgroundColor: theme.colors.surface,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.xs,
    },
    actionButton: {
      minWidth: 72,
      minHeight: 44,
      paddingHorizontal: theme.spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cancelText: { color: theme.colors.text.secondary },
    doneText: {
      color: theme.colors.primary,
      fontWeight: '600',
    },
  });

  const renderPreset = (label: string, presetValue: ReportDateRangePreset) => {
    const selected = preset === presetValue;

    return (
      <Pressable
        key={presetValue}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        onPress={() => handlePresetChange(presetValue)}
        style={[styles.presetButton, selected && styles.presetButtonSelected]}
      >
        <AppText
          variant="caption"
          style={[styles.presetText, selected && styles.presetTextSelected]}
        >
          {label}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.presetRow}>
        {renderPreset('This Month', 'thisMonth')}
        {renderPreset('Last Month', 'lastMonth')}
        {renderPreset('Custom', 'custom')}
      </View>

      <AppText variant="caption" style={styles.selectedRange}>
        {selectedRangeText}
      </AppText>

      <UIDatePicker
        mode="range"
        startDate={draftStartDate}
        endDate={draftEndDate}
        maxDate={new Date()}
        style={styles.calendar}
        styles={datePickerStyles}
        onChange={handleDateChange}
      />

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel date range"
          onPress={onClose}
          style={styles.actionButton}
        >
          <AppText style={styles.cancelText}>Cancel</AppText>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save date range"
          onPress={handleDone}
          style={styles.actionButton}
        >
          <AppText style={styles.doneText}>Done</AppText>
        </Pressable>
      </View>
    </View>
  );
};
