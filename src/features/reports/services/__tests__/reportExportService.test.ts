import { reportsApi } from '../../api';
import { reportExportService } from '../reportExportService';

jest.mock('../../api', () => ({
  reportsApi: {
    exportTransactions: jest.fn(),
  },
}));

describe('reportExportService', () => {
  const mockedExportTransactions = reportsApi.exportTransactions as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exports a PDF report with the selected date range', async () => {
    const binaryData = new ArrayBuffer(16);

    mockedExportTransactions.mockResolvedValue(binaryData);

    const result = await reportExportService.exportReport('pdf', {
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(mockedExportTransactions).toHaveBeenCalledWith({
      format: 'pdf',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(result).toEqual({
      format: 'pdf',
      data: binaryData,
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });
  });

  it('exports a CSV report with the selected date range', async () => {
    const binaryData = new ArrayBuffer(16);

    mockedExportTransactions.mockResolvedValue(binaryData);

    const result = await reportExportService.exportReport('csv', {
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(mockedExportTransactions).toHaveBeenCalledWith({
      format: 'csv',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(result).toEqual({
      format: 'csv',
      data: binaryData,
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });
  });

  it('exports without date parameters when no range is selected', async () => {
    const binaryData = new ArrayBuffer(16);

    mockedExportTransactions.mockResolvedValue(binaryData);

    const result = await reportExportService.exportReport('pdf', {
      startDate: null,
      endDate: null,
    });

    expect(mockedExportTransactions).toHaveBeenCalledWith({
      format: 'pdf',
    });

    expect(result).toEqual({
      format: 'pdf',
      data: binaryData,
    });
  });

  it('exports with only a start date', async () => {
    const binaryData = new ArrayBuffer(16);

    mockedExportTransactions.mockResolvedValue(binaryData);

    const result = await reportExportService.exportReport('csv', {
      startDate: '2026-07-01',
      endDate: null,
    });

    expect(mockedExportTransactions).toHaveBeenCalledWith({
      format: 'csv',
      startDate: '2026-07-01',
    });

    expect(result).toEqual({
      format: 'csv',
      data: binaryData,
      startDate: '2026-07-01',
    });
  });

  it('propagates API errors', async () => {
    const error = new Error('Report export failed');

    mockedExportTransactions.mockRejectedValue(error);

    await expect(
      reportExportService.exportReport('pdf', {
        startDate: '2026-07-01',
        endDate: '2026-07-31',
      }),
    ).rejects.toBe(error);
  });

  it('does not call the API when the date range is invalid', async () => {
    await expect(
      reportExportService.exportReport('pdf', {
        startDate: '2026-07-31',
        endDate: '2026-07-01',
      }),
    ).rejects.toThrow('Report start date cannot be after end date');

    expect(mockedExportTransactions).not.toHaveBeenCalled();
  });
});
