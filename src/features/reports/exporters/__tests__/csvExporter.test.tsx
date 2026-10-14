import { csvExporter } from '../csvExporter';

describe('csvExporter', () => {
  it('exports CSV data with the correct metadata', () => {
    const binaryData = new ArrayBuffer(16);

    const result = csvExporter.export({
      format: 'csv',
      data: binaryData,
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(result).toEqual({
      data: binaryData,
      fileName: 'transactions.csv',
      mimeType: 'text/csv',
    });
  });

  it('supports CSV exports without a date range', () => {
    const binaryData = new ArrayBuffer(16);

    const result = csvExporter.export({
      format: 'csv',
      data: binaryData,
    });

    expect(result).toEqual({
      data: binaryData,
      fileName: 'transactions.csv',
      mimeType: 'text/csv',
    });
  });

  it('rejects PDF data', () => {
    const binaryData = new ArrayBuffer(16);

    expect(() =>
      csvExporter.export({
        format: 'pdf',
        data: binaryData,
      }),
    ).toThrow('CSV exporter can only process CSV reports');
  });

  it('preserves the original binary data without modifying it', () => {
    const bytes = new Uint8Array([0, 44, 10, 255]);
    const binaryData = bytes.buffer;

    const result = csvExporter.export({
      format: 'csv',
      data: binaryData,
    });

    expect(result.data).toBe(binaryData);
    expect(Array.from(new Uint8Array(result.data))).toEqual([0, 44, 10, 255]);
  });

  it('returns CSV metadata consistently regardless of date range', () => {
    const binaryData = new Uint8Array([65, 66, 67]).buffer;

    const result = csvExporter.export({
      format: 'csv',
      data: binaryData,
      startDate: '2026-07-01',
    });

    expect(result.fileName).toBe('transactions.csv');
    expect(result.mimeType).toBe('text/csv');
    expect(result.data).toBe(binaryData);
  });
});
