/**
 * Transaction type values supported by the application.
 *
 * The backend currently exposes transactionType as a String
 * in TransactionResponse and uses TransactionType for update
 * requests. These values represent the transaction categories
 * used by the application.
 */
export type TransactionType = 'INCOME' | 'EXPENSE';

/**
 * Source from which the transaction originated.
 *
 * The backend TransactionResponse exposes source as String,
 * therefore this response model intentionally keeps source
 * as string instead of restricting it to an invented enum.
 */
export type TransactionSource = string;

/**
 * Canonical transaction response returned by the backend.
 *
 * Backend contract:
 * GET /api/v1/transactions
 * GET /api/v1/transactions/{id}
 * GET /api/v1/messages/{id}/reprocess
 * POST /api/v1/transactions
 * PUT /api/v1/transactions/{id}
 */
export type TransactionResponse = {
  id: number;
  amount: number;
  merchant: string;
  category: string;
  transactionType: string;
  source: TransactionSource;
  transactionDate: string;
};

/**
 * Request payload used when creating a transaction.
 *
 * Backend endpoint:
 * POST /api/v1/transactions
 */
export type CreateTransactionRequest = {
  amount: number;
  merchant: string;
  category: string;
  transactionType: string;
  source: string;
  transactionDate: string;
};

/**
 * Request payload used when updating a transaction.
 *
 * Backend endpoint:
 * PUT /api/v1/transactions/{id}
 */
export type UpdateTransactionRequest = {
  amount: number;
  merchant: string;
  category: string;
  transactionType: TransactionType;
  transactionDate: string;
};

/**
 * Fields maintained by the Add/Edit Transaction form.
 *
 * The form keeps amount as a string while the user is editing.
 * It will be converted to a number before creating the API
 * request.
 */
export type TransactionFormValues = {
  amount: string;
  merchant: string;
  category: string;
  transactionType: TransactionType;
  transactionDate: string;
  source: string;
};

/**
 * Form values used when creating a transaction.
 *
 * Source is required for create mode according to the backend
 * CreateTransactionRequest contract.
 */
export type CreateTransactionFormValues = TransactionFormValues;

/**
 * Form values used when editing a transaction.
 *
 * Source is intentionally excluded because it is not supported
 * by UpdateTransactionRequest.
 */
export type EditTransactionFormValues = Omit<TransactionFormValues, 'source'>;

/**
 * Query parameters supported by transaction search.
 *
 * GET /api/v1/transactions/search
 */
export type TransactionSearchParams = {
  merchant?: string;
  category?: string;
  transactionType?: TransactionType;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
};

/**
 * Paginated transaction response returned by:
 *
 * GET /api/v1/transactions/search
 */
export type PaginatedTransactionResponse = {
  transactions: TransactionResponse[];
  currentPage: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

/**
 * Fields supported for transaction sorting.
 */
export type TransactionSortBy = 'transactionDate' | 'amount' | 'merchant' | 'category';

/**
 * Sort direction supported by the transaction search API.
 */
export type TransactionSortDirection = 'ASC' | 'DESC';
