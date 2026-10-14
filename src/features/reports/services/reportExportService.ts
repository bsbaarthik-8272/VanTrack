import { reportsApi } from '../api';
import type { ReportDateRange, ReportExportFormat } from '../types';
import { mapReportDateRangeToRequest } from '../utils';

export interface ReportExportResult {
  format: ReportExportFormat;
  data: ArrayBuffer;
  startDate?: string;
  endDate?: string;
}

const exportReport = async (
  format: ReportExportFormat,
  dateRange: ReportDateRange,
): Promise<ReportExportResult> => {
  const dateParams = mapReportDateRangeToRequest(dateRange);

  const data = await reportsApi.exportTransactions({
    format,
    ...dateParams,
  });

  return {
    format,
    data,
    ...dateParams,
  };
};

export const reportExportService = {
  exportReport,
};
