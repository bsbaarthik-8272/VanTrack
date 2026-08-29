export type ApiQueryFunction<TData> = (signal?: AbortSignal) => Promise<TData>;
