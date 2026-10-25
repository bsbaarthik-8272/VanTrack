export interface GmailAuthorizationUrlResponse {
  authorizationUrl: string;
}

export interface GmailConnectionStatus {
  connected: boolean;
  emailAddress: string | null;
  connectedAt: string | null;
  requiresReauthorization: boolean;
  /** Backend-confirmed successful-import watermark, represented as a UTC instant. */
  lastSuccessfulSyncAt: string | null;
}

export interface GmailImportResponse {
  emailsScanned: number;
  newMessagesImported: number;
  duplicateMessagesSkipped: number;
  messagesProcessed: number;
  transactionsCreated: number;
  nonTransactionMessages: number;
  duplicateTransactions: number;
  processingFailures: number;
  /** Present only when the backend can describe the imported range. */
  syncRangeStart: string | null;
  syncRangeEnd: string | null;
  /** Only set by the backend after a complete successful import. */
  lastSuccessfulSyncAt: string | null;
}

export type GmailOAuthCompletionResult = 'success' | 'cancelled' | 'failed';

export type GmailOAuthFailureReason =
  'invalid_state' | 'invalid_callback' | 'authorization_failed' | 'connection_failed';

export interface GmailOAuthCompletion {
  result: GmailOAuthCompletionResult;
  reason?: GmailOAuthFailureReason;
}
