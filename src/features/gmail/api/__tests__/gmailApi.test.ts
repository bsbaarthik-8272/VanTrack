import { apiClient } from '../../../../shared/api';
import { gmailApi } from '../gmailApi';

jest.mock('../../../../shared/api', () => ({
  apiClient: {
    delete: jest.fn(),
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockedApiClient = jest.mocked(apiClient);

describe('gmailApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('uses the verified backend authorization and status endpoints', async () => {
    mockedApiClient.get
      .mockResolvedValueOnce({
        data: { authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth' },
      })
      .mockResolvedValueOnce({
        data: {
          connected: true,
          emailAddress: 'user@gmail.com',
          connectedAt: '2026-10-19T10:30:00',
          requiresReauthorization: false,
          lastSuccessfulSyncAt: null,
        },
      });

    await expect(gmailApi.getAuthorizationUrl()).resolves.toEqual({
      authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    });
    await expect(gmailApi.getConnectionStatus()).resolves.toMatchObject({
      connected: true,
      emailAddress: 'user@gmail.com',
    });

    expect(mockedApiClient.get).toHaveBeenNthCalledWith(1, '/api/v1/gmail/auth-url');
    expect(mockedApiClient.get).toHaveBeenNthCalledWith(2, '/api/v1/gmail/status');
  });

  it('rejects malformed authorization and status responses rather than fabricating state', async () => {
    mockedApiClient.get
      .mockResolvedValueOnce({
        data: { authorizationUrl: 'vantrack://gmail/complete?result=success' },
      })
      .mockResolvedValueOnce({
        data: {
          connected: false,
          emailAddress: 'unexpected@gmail.com',
          connectedAt: null,
          requiresReauthorization: false,
        },
      });

    await expect(gmailApi.getAuthorizationUrl()).rejects.toThrow(
      'Unexpected Gmail authorization URL response.',
    );
    await expect(gmailApi.getConnectionStatus()).rejects.toThrow(
      'Unexpected Gmail connection status response.',
    );
  });

  it('rejects malformed import summaries rather than reporting invented import results', async () => {
    mockedApiClient.post.mockResolvedValue({
      data: {
        emailsScanned: 10,
        newMessagesImported: 1,
        duplicateMessagesSkipped: 9,
        messagesProcessed: 1,
        transactionsCreated: '1',
        nonTransactionMessages: 0,
        duplicateTransactions: 0,
        processingFailures: 0,
      },
    });

    await expect(gmailApi.importEmails()).rejects.toThrow('Unexpected Gmail import response.');
  });

  it('uses the verified import and local-disconnect contracts', async () => {
    const summary = {
      emailsScanned: 10,
      newMessagesImported: 4,
      duplicateMessagesSkipped: 6,
      messagesProcessed: 4,
      transactionsCreated: 3,
      nonTransactionMessages: 1,
      duplicateTransactions: 0,
      processingFailures: 0,
      syncRangeStart: '2026-09-30T18:30:00Z',
      syncRangeEnd: '2026-10-21T08:55:10.125Z',
      lastSuccessfulSyncAt: '2026-10-21T08:55:10.125Z',
    };
    mockedApiClient.post.mockResolvedValue({ data: summary });
    mockedApiClient.delete.mockResolvedValue({});

    await expect(gmailApi.importEmails()).resolves.toEqual(summary);
    await expect(gmailApi.disconnect()).resolves.toBeUndefined();

    expect(mockedApiClient.post).toHaveBeenCalledWith('/api/v1/gmail/import', undefined, {
      timeout: 900_000,
    });
    expect(mockedApiClient.delete).toHaveBeenCalledWith('/api/v1/gmail/disconnect');
  });
});
