import { apiClient } from '../../../shared/api';
import type {
  GmailAuthorizationUrlResponse,
  GmailConnectionStatus,
  GmailImportResponse,
} from '../types';

const GMAIL_BASE_PATH = '/api/v1/gmail';
// A first import can process the user's current calendar month and may take several minutes.
// Normal API calls retain the shared timeout; only this explicitly user-started operation waits longer.
const GMAIL_IMPORT_TIMEOUT_MS = 900_000;

const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const invalidResponse = (endpoint: string): Error =>
  new Error(`Unexpected Gmail ${endpoint} response.`);

const parseAuthorizationUrlResponse = (value: unknown): GmailAuthorizationUrlResponse => {
  if (!isRecord(value) || typeof value.authorizationUrl !== 'string') {
    throw invalidResponse('authorization URL');
  }

  try {
    const url = new URL(value.authorizationUrl);

    if (url.protocol !== 'https:') {
      throw invalidResponse('authorization URL');
    }
  } catch {
    throw invalidResponse('authorization URL');
  }

  return { authorizationUrl: value.authorizationUrl };
};

const parseConnectionStatus = (value: unknown): GmailConnectionStatus => {
  if (
    !isRecord(value) ||
    typeof value.connected !== 'boolean' ||
    typeof value.requiresReauthorization !== 'boolean' ||
    (value.emailAddress !== null && typeof value.emailAddress !== 'string') ||
    (value.connectedAt !== null && typeof value.connectedAt !== 'string') ||
    (value.lastSuccessfulSyncAt !== null && typeof value.lastSuccessfulSyncAt !== 'string')
  ) {
    throw invalidResponse('connection status');
  }

  if (value.connected && (value.emailAddress === null || value.connectedAt === null)) {
    throw invalidResponse('connection status');
  }

  if (!value.connected && (value.emailAddress !== null || value.connectedAt !== null)) {
    throw invalidResponse('connection status');
  }

  return {
    connected: value.connected,
    emailAddress: value.emailAddress,
    connectedAt: value.connectedAt,
    requiresReauthorization: value.requiresReauthorization,
    lastSuccessfulSyncAt: value.lastSuccessfulSyncAt,
  };
};

const parseImportResponse = (value: unknown): GmailImportResponse => {
  const fields = [
    'emailsScanned',
    'newMessagesImported',
    'duplicateMessagesSkipped',
    'messagesProcessed',
    'transactionsCreated',
    'nonTransactionMessages',
    'duplicateTransactions',
    'processingFailures',
  ] as const;

  if (!isRecord(value) || fields.some((field) => !isNonNegativeInteger(value[field]))) {
    throw invalidResponse('import');
  }

  if (
    (value.syncRangeStart !== null && typeof value.syncRangeStart !== 'string') ||
    (value.syncRangeEnd !== null && typeof value.syncRangeEnd !== 'string') ||
    (value.lastSuccessfulSyncAt !== null && typeof value.lastSuccessfulSyncAt !== 'string')
  ) {
    throw invalidResponse('import');
  }

  const getField = (field: (typeof fields)[number]): number => {
    const fieldValue = value[field];

    if (!isNonNegativeInteger(fieldValue)) {
      throw invalidResponse('import');
    }

    return fieldValue;
  };

  return {
    emailsScanned: getField('emailsScanned'),
    newMessagesImported: getField('newMessagesImported'),
    duplicateMessagesSkipped: getField('duplicateMessagesSkipped'),
    messagesProcessed: getField('messagesProcessed'),
    transactionsCreated: getField('transactionsCreated'),
    nonTransactionMessages: getField('nonTransactionMessages'),
    duplicateTransactions: getField('duplicateTransactions'),
    processingFailures: getField('processingFailures'),
    syncRangeStart: value.syncRangeStart,
    syncRangeEnd: value.syncRangeEnd,
    lastSuccessfulSyncAt: value.lastSuccessfulSyncAt,
  };
};

export const gmailApi = {
  getAuthorizationUrl: async (): Promise<GmailAuthorizationUrlResponse> => {
    const response = await apiClient.get<unknown>(`${GMAIL_BASE_PATH}/auth-url`);

    return parseAuthorizationUrlResponse(response.data);
  },

  getConnectionStatus: async (): Promise<GmailConnectionStatus> => {
    const response = await apiClient.get<unknown>(`${GMAIL_BASE_PATH}/status`);

    return parseConnectionStatus(response.data);
  },

  importEmails: async (): Promise<GmailImportResponse> => {
    const response = await apiClient.post<unknown>(`${GMAIL_BASE_PATH}/import`, undefined, {
      timeout: GMAIL_IMPORT_TIMEOUT_MS,
    });

    return parseImportResponse(response.data);
  },

  disconnect: async (): Promise<void> => {
    await apiClient.delete(`${GMAIL_BASE_PATH}/disconnect`);
  },
};
