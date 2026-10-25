import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { Linking } from 'react-native';

import { ErrorType } from '../../../../shared/errors';
import { gmailApi } from '../../api';
import type { GmailImportResponse } from '../../types';
import { GMAIL_CONNECTION_QUERY_KEY } from '../queryKeys';
import { useGmailConnectionQuery } from '../useGmailConnectionQuery';
import {
  useGmailAuthorizationMutation,
  useGmailDisconnectMutation,
  useGmailImportMutation,
} from '../useGmailMutations';

jest.mock('../../api', () => ({
  gmailApi: {
    disconnect: jest.fn(),
    getAuthorizationUrl: jest.fn(),
    getConnectionStatus: jest.fn(),
    importEmails: jest.fn(),
  },
}));

const mockedGmailApi = jest.mocked(gmailApi);
const mockOpenUrl = jest.spyOn(Linking, 'openURL');

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      mutations: { retry: false, gcTime: Infinity },
      queries: { retry: false, gcTime: Infinity },
    },
  });

const createWrapper =
  (queryClient: QueryClient) =>
  ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

const importSummary = {
  emailsScanned: 10,
  newMessagesImported: 4,
  duplicateMessagesSkipped: 6,
  messagesProcessed: 4,
  transactionsCreated: 3,
  nonTransactionMessages: 1,
  duplicateTransactions: 0,
  processingFailures: 0,
  syncRangeStart: null,
  syncRangeEnd: null,
  lastSuccessfulSyncAt: null,
};

describe('Gmail query hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('opens only the HTTPS authorization URL returned by the backend', async () => {
    mockedGmailApi.getAuthorizationUrl.mockResolvedValue({
      authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth?opaque=value',
    });
    mockOpenUrl.mockResolvedValue(true);
    const queryClient = createQueryClient();
    const { result, unmount } = await renderHook(() => useGmailAuthorizationMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(mockedGmailApi.getAuthorizationUrl).toHaveBeenCalledTimes(1);
    expect(mockOpenUrl).toHaveBeenCalledWith(
      'https://accounts.google.com/o/oauth2/v2/auth?opaque=value',
    );
    unmount();
  });

  it('propagates browser-opening failures instead of presenting a false authorization success', async () => {
    mockedGmailApi.getAuthorizationUrl.mockResolvedValue({
      authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth?opaque=value',
    });
    mockOpenUrl.mockRejectedValue(new Error('Browser unavailable'));
    const queryClient = createQueryClient();
    const { result, unmount } = await renderHook(() => useGmailAuthorizationMutation(), {
      wrapper: createWrapper(queryClient),
    });

    let mutationError: unknown;
    await act(async () => {
      try {
        await result.current.mutateAsync();
      } catch (error) {
        mutationError = error;
      }
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mutationError).toMatchObject({ type: ErrorType.API });
    expect(mockOpenUrl).toHaveBeenCalledTimes(1);

    unmount();
  });

  it('reads backend-confirmed Gmail status through the feature query key', async () => {
    const status = {
      connected: false,
      emailAddress: null,
      connectedAt: null,
      requiresReauthorization: true,
      lastSuccessfulSyncAt: null,
    };
    mockedGmailApi.getConnectionStatus.mockResolvedValue(status);
    const queryClient = createQueryClient();

    const { result, unmount } = await renderHook(() => useGmailConnectionQuery(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.data).toEqual(status));

    expect(mockedGmailApi.getConnectionStatus).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(GMAIL_CONNECTION_QUERY_KEY)).toEqual(status);
    unmount();
  });

  it('invalidates affected server state after a successful import', async () => {
    mockedGmailApi.importEmails.mockResolvedValue(importSummary);
    const queryClient = createQueryClient();
    const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');
    const { result, unmount } = await renderHook(() => useGmailImportMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['transactions'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['dashboard'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['analytics'] });
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: GMAIL_CONNECTION_QUERY_KEY });
    unmount();
  });

  it('returns a confirmed import result even if post-import refreshes are still running', async () => {
    mockedGmailApi.importEmails.mockResolvedValue(importSummary);
    const queryClient = createQueryClient();
    const invalidateQueries = jest
      .spyOn(queryClient, 'invalidateQueries')
      .mockImplementation(() => new Promise<void>(() => {}));
    const { result, unmount } = await renderHook(() => useGmailImportMutation(), {
      wrapper: createWrapper(queryClient),
    });

    let response: GmailImportResponse | undefined;
    await act(async () => {
      response = await result.current.mutateAsync();
    });

    expect(response).toEqual(importSummary);
    expect(invalidateQueries).toHaveBeenCalledTimes(4);
    unmount();
  });

  it('refreshes Gmail status after local disconnect without affecting app authentication', async () => {
    mockedGmailApi.disconnect.mockResolvedValue();
    const queryClient = createQueryClient();
    const invalidateQueries = jest.spyOn(queryClient, 'invalidateQueries');
    const { result, unmount } = await renderHook(() => useGmailDisconnectMutation(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(invalidateQueries).toHaveBeenCalledTimes(1);
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: GMAIL_CONNECTION_QUERY_KEY });
    unmount();
  });
});
