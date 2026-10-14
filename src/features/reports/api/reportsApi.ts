import { apiClient } from '../../../shared/api/client/apiClient';
import type { ReportExportFormat, ReportExportRequest } from '../types';

const REPORTS_BASE_PATH = '/api/v1/reports/transactions';

const buildReportParams = (request: ReportExportRequest): Record<string, string> => {
  const params: Record<string, string> = {};

  if (request.startDate) {
    params.startDate = request.startDate;
  }

  if (request.endDate) {
    params.endDate = request.endDate;
  }

  return params;
};

const getReportEndpoint = (format: ReportExportFormat): string => {
  return `${REPORTS_BASE_PATH}/${format}`;
};

/**
 * Exports transaction data from the backend.
 *
 * The backend returns the generated report as binary data.
 *
 * File creation, storage, sharing, and opening are intentionally
 * handled outside this API layer.
 */
const exportTransactions = async (request: ReportExportRequest): Promise<ArrayBuffer> => {
  const endpoint = getReportEndpoint(request.format);

  const response = await apiClient.get<ArrayBuffer>(endpoint, {
    params: buildReportParams(request),
    responseType: 'arraybuffer',
  });

  return response.data;
};

export const reportsApi = {
  exportTransactions,
};
