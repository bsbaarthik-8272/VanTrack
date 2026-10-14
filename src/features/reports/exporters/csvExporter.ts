import type { ReportExportResult } from '../services';

export interface CsvExportResult {
  data: ArrayBuffer;
  fileName: string;
  mimeType: 'text/csv';
}

const DEFAULT_CSV_FILE_NAME = 'transactions.csv';

const exportCsv = (result: ReportExportResult): CsvExportResult => {
  if (result.format !== 'csv') {
    throw new Error('CSV exporter can only process CSV reports');
  }

  return {
    data: result.data,
    fileName: DEFAULT_CSV_FILE_NAME,
    mimeType: 'text/csv',
  };
};

export const csvExporter = {
  export: exportCsv,
};
