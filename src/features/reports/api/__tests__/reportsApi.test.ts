import { apiClient } from '../../../../shared/api/client/apiClient';
import { reportsApi } from '../reportsApi';

jest.mock('../../../../shared/api/client/apiClient', () => ({
  apiClient: {
    get: jest.fn(),
  },
}));

describe('reportsApi', () => {
  const mockedGet = apiClient.get as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exports a PDF report with date range', async () => {
    const binaryData = new ArrayBuffer(8);

    mockedGet.mockResolvedValue({
      data: binaryData,
    });

    const result = await reportsApi.exportTransactions({
      format: 'pdf',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(mockedGet).toHaveBeenCalledWith('/api/v1/reports/transactions/pdf', {
      params: {
        startDate: '2026-07-01',
        endDate: '2026-07-31',
      },
      responseType: 'arraybuffer',
    });

    expect(result).toBe(binaryData);
  });

  it('exports a CSV report with date range', async () => {
    const binaryData = new ArrayBuffer(8);

    mockedGet.mockResolvedValue({
      data: binaryData,
    });

    const result = await reportsApi.exportTransactions({
      format: 'csv',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
    });

    expect(mockedGet).toHaveBeenCalledWith('/api/v1/reports/transactions/csv', {
      params: {
        startDate: '2026-07-01',
        endDate: '2026-07-31',
      },
      responseType: 'arraybuffer',
    });

    expect(result).toBe(binaryData);
  });

  it('does not send date parameters when no date range is provided', async () => {
    const binaryData = new ArrayBuffer(8);

    mockedGet.mockResolvedValue({
      data: binaryData,
    });

    await reportsApi.exportTransactions({
      format: 'csv',
    });

    expect(mockedGet).toHaveBeenCalledWith('/api/v1/reports/transactions/csv', {
      params: {},
      responseType: 'arraybuffer',
    });
  });

  it('propagates API errors to the caller', async () => {
    const error = new Error('Report export failed');

    mockedGet.mockRejectedValue(error);

    await expect(
      reportsApi.exportTransactions({
        format: 'pdf',
      }),
    ).rejects.toBe(error);
  });
});
