/**
 * Supported report export formats.
 *
 * These values directly correspond to the two verified
 * backend report endpoints:
 *
 * - /api/v1/reports/transactions/pdf
 * - /api/v1/reports/transactions/csv
 */
export type ReportExportFormat = 'pdf' | 'csv';

/**
 * Client-side status for a report export.
 *
 * `processing` is useful for the Recent Exports UI while an
 * export is being generated.
 *
 * `ready` means the file was successfully generated/stored.
 *
 * `failed` allows the local history to represent an unsuccessful
 * export without treating it as a backend report status.
 */
export type ReportExportStatus = 'processing' | 'ready' | 'failed';

/**
 * Date range used by the Reports feature.
 *
 * The backend report endpoints accept LocalDate values, so the
 * frontend will eventually send ISO calendar dates:
 *
 * YYYY-MM-DD
 */
export interface ReportDateRange {
  startDate: string | null;
  endDate: string | null;
}

/**
 * Presets supported by the Reports date-range UI.
 *
 * `custom` represents a user-selected date range.
 */
export type ReportDateRangePreset = 'thisMonth' | 'lastMonth' | 'custom';

/**
 * Current date/filter state maintained by the Reports screen.
 *
 * Category, transaction type, and payment method are currently
 * UI-level filter values.
 *
 * They must NOT be sent to the Reports export endpoints because
 * those endpoints currently accept only startDate and endDate.
 */
export interface ReportFilterState {
  dateRange: ReportDateRange;
  dateRangePreset: ReportDateRangePreset;
  category: string | null;
  transactionType: string | null;
  paymentMethod: string | null;
}

/**
 * Request used by the report export service.
 *
 * The format determines whether the PDF or CSV endpoint is used.
 *
 * Dates remain optional because the backend report endpoints
 * explicitly allow both startDate and endDate to be omitted.
 */
export interface ReportExportRequest {
  format: ReportExportFormat;
  startDate?: string;
  endDate?: string;
}

/**
 * Local client-side record for the Recent Exports section.
 *
 * This is intentionally NOT a backend response type.
 *
 * The current backend API documentation contains PDF/CSV export
 * endpoints but no report-history endpoint, so Recent Exports
 * will be maintained locally.
 */
export interface ReportExportRecord {
  id: string;
  format: ReportExportFormat;
  fileName: string;
  startDate: string | null;
  endDate: string | null;
  status: ReportExportStatus;
  createdAt: string;
}

/**
 * Presentation model for the Reports monthly breakdown chart.
 *
 * This is a Reports-specific view model created from the existing
 * analytics monthly-trend data.
 *
 * It intentionally does not duplicate DailyTrendResponse.
 */
export interface ReportMonthlyBreakdownPoint {
  label: string;
  income: number;
  expense: number;
  savings: number;
}

export * from './analytics';
