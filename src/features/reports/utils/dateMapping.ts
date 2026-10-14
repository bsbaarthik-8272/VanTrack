import dayjs from 'dayjs';

import type { ReportDateRange, ReportExportRequest } from '../types';

export const REPORT_API_DATE_FORMAT = 'YYYY-MM-DD';

export const isValidReportDateRange = (dateRange: ReportDateRange): boolean => {
  const { startDate, endDate } = dateRange;

  if (!startDate || !endDate) {
    return true;
  }

  return !dayjs(startDate).isAfter(dayjs(endDate), 'day');
};

export const mapReportDateRangeToRequest = (
  dateRange: ReportDateRange,
): Pick<ReportExportRequest, 'startDate' | 'endDate'> => {
  if (!isValidReportDateRange(dateRange)) {
    throw new Error('Report start date cannot be after end date');
  }

  return {
    ...(dateRange.startDate
      ? {
          startDate: dayjs(dateRange.startDate).format(REPORT_API_DATE_FORMAT),
        }
      : {}),
    ...(dateRange.endDate
      ? {
          endDate: dayjs(dateRange.endDate).format(REPORT_API_DATE_FORMAT),
        }
      : {}),
  };
};
