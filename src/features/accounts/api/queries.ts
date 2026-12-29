import { queryOptions, mutationOptions, keepPreviousData } from '@tanstack/react-query';
import { getAccounts, saveAccount } from './service';
import type { AccountsListParams } from './types';
export const accountsQueries = {
  all: () => ['accounts'] as const,
  list: (filters: AccountsListParams) =>
    queryOptions({
      queryKey: [...accountsQueries.all(), 'list', filters],
      queryFn: ({ signal }) => getAccounts(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
      refetchOnWindowFocus: false
    })
};
export const accountsMutations = {
  save: () => mutationOptions({ mutationFn: saveAccount, retry: false })
};
