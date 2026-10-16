import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppEmptyState, AppFeedback } from '../../../shared/components';
import { handleAppError } from '../../../shared/errors';
import { useTheme } from '../../../shared/theme';
import {
  GenerateReportButton,
  MonthlyBreakdownCard,
  QuickExportCard,
  RecentExportsCard,
  ReportFilters,
  ReportQueryState,
  ReportsHeader,
  ReportSummaryCard,
} from '../components';
import { csvExporter, pdfExporter } from '../exporters';
import { useMonthlyAnalyticsQuery, useMonthlyTrendQuery } from '../hooks';
import { reportExportService, reportFileService } from '../services';
import type { ReportDateRange, ReportDateRangePreset, ReportExportFormat } from '../types';
import { getCurrentAnalyticsPeriod, mapDailyTrendsToWeeklyBreakdown } from '../utils';

const EXPORT_FEEDBACK_DURATION = 5000;

export const ReportsScreen = () => {
  const [dateRange, setDateRange] = useState<ReportDateRange>(() => ({
    startDate: dayjs().startOf('month').format('YYYY-MM-DD'),
    endDate: dayjs().endOf('month').format('YYYY-MM-DD'),
  }));

  const [dateRangePreset, setDateRangePreset] = useState<ReportDateRangePreset>('thisMonth');

  const handleDateRangeChange = (
    nextDateRange: ReportDateRange,
    nextPreset: ReportDateRangePreset,
  ) => {
    setDateRange(nextDateRange);
    setDateRangePreset(nextPreset);
  };

  const monthlyAnalyticsQuery = useMonthlyAnalyticsQuery();
  const monthlyTrendQuery = useMonthlyTrendQuery();

  const period = getCurrentAnalyticsPeriod();

  const weeklyBreakdown = mapDailyTrendsToWeeklyBreakdown(
    monthlyTrendQuery.data?.dailyTrends ?? [],
  );

  const [exportFormat, setExportFormat] = useState<ReportExportFormat | null>(null);
  const [exportingFormat, setExportingFormat] = useState<ReportExportFormat | null>(null);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!exportSuccessMessage && !exportErrorMessage) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setExportSuccessMessage(null);
      setExportErrorMessage(null);
    }, EXPORT_FEEDBACK_DURATION);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [exportSuccessMessage, exportErrorMessage]);

  const isExporting = exportingFormat !== null;

  // Prevent overlapping requests before React updates the disabled button.
  const exportInProgressRef = useRef(false);

  const handleExport = async (format: ReportExportFormat) => {
    if (exportInProgressRef.current) {
      return;
    }

    exportInProgressRef.current = true;
    setExportingFormat(format);
    setExportSuccessMessage(null);
    setExportErrorMessage(null);

    try {
      const result = await reportExportService.exportReport(format, dateRange);

      const file = format === 'csv' ? csvExporter.export(result) : pdfExporter.export(result);

      const savedFile = await reportFileService.write(file);

      setExportSuccessMessage(`${savedFile.fileName} was exported successfully.`);
    } catch (error: unknown) {
      const handledError = handleAppError(error);

      setExportErrorMessage(handledError.userFacing.message);
    } finally {
      exportInProgressRef.current = false;
      setExportingFormat(null);
    }
  };

  const { theme } = useTheme();

  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    content: {
      gap: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.xl,
    },

    sections: {
      gap: theme.spacing.md,
    },

    toast: {
      position: 'absolute',
      top: theme.spacing.xxl + theme.spacing.md,
      left: '5%',
      width: '90%',
      padding: theme.spacing.xs,
      zIndex: 1,
      ...theme.shadows.md,
    },
  });

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <ReportsHeader />

        <View style={styles.sections}>
          <ReportQueryState
            isLoading={monthlyAnalyticsQuery.isLoading}
            isError={monthlyAnalyticsQuery.isError}
            hasData={Boolean(monthlyAnalyticsQuery.data)}
            error={
              monthlyAnalyticsQuery.isError
                ? handleAppError(monthlyAnalyticsQuery.error).userFacing
                : null
            }
            loadingMessage="Loading financial summary..."
            errorTitle="Unable to load financial summary"
            retryLabel="Retry summary"
            loadingTestID="reports-summary-loading"
            errorTestID="reports-summary-error"
            refreshErrorTestID="reports-summary-refresh-error"
            onRetry={() => {
              void monthlyAnalyticsQuery.refetch();
            }}
          />

          {monthlyAnalyticsQuery.data ? (
            monthlyAnalyticsQuery.data.transactionCount === 0 ? (
              <AppEmptyState
                testID="report-summary-empty-state"
                title="No transactions yet"
                description="Your financial summary will appear here once you have transactions for this month."
              />
            ) : (
              <ReportSummaryCard
                period={period}
                transactionCount={monthlyAnalyticsQuery.data.transactionCount}
                income={monthlyAnalyticsQuery.data.totalIncome}
                expense={monthlyAnalyticsQuery.data.totalExpense}
                savings={monthlyAnalyticsQuery.data.savings}
              />
            )
          ) : null}

          <QuickExportCard
            selectedFormat={exportFormat}
            onFormatSelect={setExportFormat}
            disabled={isExporting}
          />

          <ReportFilters
            dateRange={dateRange}
            dateRangePreset={dateRangePreset}
            onDateRangeChange={handleDateRangeChange}
          />

          <ReportQueryState
            isLoading={monthlyTrendQuery.isLoading}
            isError={monthlyTrendQuery.isError}
            hasData={Boolean(monthlyTrendQuery.data)}
            error={
              monthlyTrendQuery.isError ? handleAppError(monthlyTrendQuery.error).userFacing : null
            }
            loadingMessage="Loading monthly breakdown..."
            errorTitle="Unable to load monthly breakdown"
            retryLabel="Retry breakdown"
            loadingTestID="reports-breakdown-loading"
            errorTestID="reports-breakdown-error"
            refreshErrorTestID="reports-breakdown-refresh-error"
            onRetry={() => {
              void monthlyTrendQuery.refetch();
            }}
          />

          {monthlyTrendQuery.data ? (
            <MonthlyBreakdownCard period={period} data={weeklyBreakdown} />
          ) : null}

          <RecentExportsCard />

          <GenerateReportButton
            format={exportFormat}
            onPress={() => {
              if (exportFormat) {
                void handleExport(exportFormat);
              }
            }}
            disabled={isExporting}
            loading={isExporting}
          />
        </View>
      </ScrollView>

      {exportSuccessMessage ? (
        <AppFeedback
          variant="success"
          title="Export successful"
          message={exportSuccessMessage}
          testID="reports-export-success"
          style={styles.toast}
        />
      ) : exportErrorMessage ? (
        <AppFeedback
          variant="error"
          title="Export failed"
          message={exportErrorMessage}
          testID="reports-export-error"
          style={styles.toast}
        />
      ) : null}
    </View>
  );
};
