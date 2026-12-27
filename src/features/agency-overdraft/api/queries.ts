import { queryOptions, keepPreviousData, mutationOptions } from '@tanstack/react-query';
import { getOverdrafts, createOverdraft, updateOverdraft, sendOverdraftOtp } from './service';
import type { OverdraftFilters, CreateOverdraft, UpdateOverdraft } from './types';
export const overdraftQueries = {
  all: () => ['agency-overdraft'] as const,
  list: (filters: OverdraftFilters) =>
    queryOptions({
      queryKey: [...overdraftQueries.all(), 'list', filters],
      queryFn: ({ signal }) => getOverdrafts(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30000,
      refetchOnWindowFocus: false
    })
};
export const overdraftMutations = {
  save: () =>
    mutationOptions({
      mutationFn: (value: { id?: number; body: CreateOverdraft | UpdateOverdraft }) =>
        value.id
          ? updateOverdraft(value.id, value.body)
          : createOverdraft(value.body as CreateOverdraft)
    }),
  otp: () =>
    mutationOptions({
      mutationFn: ({ email, bySMS }: { email: string; bySMS: boolean }) =>
        sendOverdraftOtp(email, bySMS)
    })
};
