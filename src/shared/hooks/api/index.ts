import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';

import { type AppError, handleAppError } from '../../errors';

/**
 * Standard API query function used by VanTrack.
 *
 * The AbortSignal is supplied by TanStack Query so requests can be
 * cancelled when appropriate.
 */
export type ApiQueryFunction<TData> = (signal?: AbortSignal) => Promise<TData>;

/**
 * Standard API mutation function used by VanTrack.
 */
export type ApiMutationFunction<TData, TVariables> = (variables: TVariables) => Promise<TData>;

/**
 * Query options used by VanTrack features.
 *
 * The error type is intentionally AppError so feature/UI code does
 * not need to understand ApiError or Axios errors.
 */
export type AppQueryOptions<TData, TQueryKey extends readonly unknown[]> = Omit<
  UseQueryOptions<TData, AppError, TData, TQueryKey>,
  'queryFn'
> & {
  queryFn: ApiQueryFunction<TData>;
};

/**
 * Mutation options used by VanTrack features.
 *
 * Mutation errors exposed to feature/UI code are AppError instances.
 */
export type AppMutationOptions<TData, TVariables, TContext = unknown> = Omit<
  UseMutationOptions<TData, AppError, TVariables, TContext>,
  'mutationFn'
> & {
  mutationFn: ApiMutationFunction<TData, TVariables>;
};

/**
 * Executes a query through the centralized application error boundary.
 *
 * API-layer errors are normalized by FE-009 into ApiError.
 * handleAppError() then converts them into AppError before the error
 * reaches TanStack Query state.
 */
export const useAppQuery = <TData, TQueryKey extends readonly unknown[]>(
  options: AppQueryOptions<TData, TQueryKey>,
): UseQueryResult<TData, AppError> => {
  const { queryFn, ...queryOptions } = options;

  return useQuery({
    ...queryOptions,
    queryFn: async ({ signal }) => {
      try {
        return await queryFn(signal);
      } catch (error: unknown) {
        throw handleAppError(error).error;
      }
    },
  });
};

/**
 * Executes a mutation through the centralized application error boundary.
 *
 * The mutation function can throw an ApiError or another unknown error.
 * The error is converted to AppError before TanStack Query receives it.
 */
export const useAppMutation = <TData, TVariables, TContext = unknown>(
  options: AppMutationOptions<TData, TVariables, TContext>,
): UseMutationResult<TData, AppError, TVariables, TContext> => {
  const { mutationFn, ...mutationOptions } = options;

  return useMutation({
    ...mutationOptions,
    mutationFn: async (variables) => {
      try {
        return await mutationFn(variables);
      } catch (error: unknown) {
        throw handleAppError(error).error;
      }
    },
  });
};
