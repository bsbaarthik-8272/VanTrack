import type { ReportExportResult } from '../services';

export interface PdfExportResult {
  data: ArrayBuffer;
  fileName: string;
  mimeType: 'application/pdf';
}

const DEFAULT_PDF_FILE_NAME = 'transactions.pdf';

const exportPdf = (result: ReportExportResult): PdfExportResult => {
  if (result.format !== 'pdf') {
    throw new Error('PDF exporter can only process PDF reports');
  }

  return {
    data: result.data,
    fileName: DEFAULT_PDF_FILE_NAME,
    mimeType: 'application/pdf',
  };
};

export const pdfExporter = {
  export: exportPdf,
};
