import { apiClient } from '../../../shared/api';
import type {
  CreateTransactionRequest,
  PaginatedTransactionResponse,
  TransactionResponse,
  TransactionSearchParams,
  UpdateTransactionRequest,
} from '../types';

const TRANSACTIONS_BASE_PATH = '/api/v1/transactions';

export const transactionsApi = {
  /**
   * Get all transactions.
   *
   * GET /api/v1/transactions
   */
  getTransactions: async (): Promise<TransactionResponse[]> => {
    const response = await apiClient.get<TransactionResponse[]>(TRANSACTIONS_BASE_PATH);

    return response.data;
  },

  /**
   * Get a single transaction by ID.
   *
   * GET /api/v1/transactions/{id}
   */
  getTransactionById: async (id: number): Promise<TransactionResponse> => {
    const response = await apiClient.get<TransactionResponse>(`${TRANSACTIONS_BASE_PATH}/${id}`);

    return response.data;
  },

  /**
   * Create a new transaction.
   *
   * POST /api/v1/transactions
   */
  createTransaction: async (request: CreateTransactionRequest): Promise<TransactionResponse> => {
    const response = await apiClient.post<TransactionResponse>(TRANSACTIONS_BASE_PATH, request);

    return response.data;
  },

  /**
   * Search and filter transactions.
   *
   * GET /api/v1/transactions/search
   */
  searchTransactions: async (
    params?: TransactionSearchParams,
  ): Promise<PaginatedTransactionResponse> => {
    const response = await apiClient.get<PaginatedTransactionResponse>(
      `${TRANSACTIONS_BASE_PATH}/search`,
      {
        params,
      },
    );

    return response.data;
  },

  /**
   * Update an existing transaction.
   *
   * PUT /api/v1/transactions/{id}
   */
  updateTransaction: async (
    id: number,
    request: UpdateTransactionRequest,
  ): Promise<TransactionResponse> => {
    const response = await apiClient.put<TransactionResponse>(
      `${TRANSACTIONS_BASE_PATH}/${id}`,
      request,
    );

    return response.data;
  },

  /**
   * Delete an existing transaction.
   *
   * DELETE /api/v1/transactions/{id}
   */
  deleteTransaction: async (transactionId: number): Promise<void> => {
    await apiClient.delete(`${TRANSACTIONS_BASE_PATH}/${transactionId}`);
  },
};
