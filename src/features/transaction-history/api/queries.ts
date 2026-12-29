import { queryOptions, keepPreviousData } from '@tanstack/react-query';
import type { TransactionListParams } from './types';
import { buildTransactionParams } from './list-params';
import { getTransactions } from './service';
export const transactionQueries = {
  all: () => ['transaction-history'] as const,
  list: (filters: TransactionListParams) =>
    queryOptions({
      queryKey: [...transactionQueries.all(), buildTransactionParams(filters).toString()],
      queryFn: ({ signal }) => getTransactions(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
      refetchOnWindowFocus: false
    })
};
