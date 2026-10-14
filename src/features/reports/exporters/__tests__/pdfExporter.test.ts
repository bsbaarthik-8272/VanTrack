import { pdfExporter } from '../pdfExporter';

describe('pdfExporter', () => {
  it('exports PDF data with the correct metadata', () => {
    const binaryData = new ArrayBuffer(16);

    const result = pdfExporter.export({
      format: 'pdf',
      data: binaryData,
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(result).toEqual({
      data: binaryData,
      fileName: 'transactions.pdf',
      mimeType: 'application/pdf',
    });
  });

  it('supports PDF exports without a date range', () => {
    const binaryData = new ArrayBuffer(16);

    const result = pdfExporter.export({
      format: 'pdf',
      data: binaryData,
    });

    expect(result).toEqual({
      data: binaryData,
      fileName: 'transactions.pdf',
      mimeType: 'application/pdf',
    });
  });

  it('rejects CSV data', () => {
    const binaryData = new ArrayBuffer(16);

    expect(() =>
      pdfExporter.export({
        format: 'csv',
        data: binaryData,
      }),
    ).toThrow('PDF exporter can only process PDF reports');
  });

  it('preserves the original PDF binary data without modifying it', () => {
    const bytes = new Uint8Array([37, 80, 68, 70, 0, 255]);
    const binaryData = bytes.buffer;

    const result = pdfExporter.export({
      format: 'pdf',
      data: binaryData,
    });

    expect(result.data).toBe(binaryData);
    expect(Array.from(new Uint8Array(result.data))).toEqual([37, 80, 68, 70, 0, 255]);
  });

  it('returns PDF metadata consistently with a partial date range', () => {
    const binaryData = new Uint8Array([37, 80, 68, 70]).buffer;

    const result = pdfExporter.export({
      format: 'pdf',
      data: binaryData,
      startDate: '2026-07-01',
    });

    expect(result.fileName).toBe('transactions.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.data).toBe(binaryData);
  });
});
