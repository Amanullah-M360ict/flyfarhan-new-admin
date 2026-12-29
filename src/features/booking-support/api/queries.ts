import { queryOptions, mutationOptions, keepPreviousData } from '@tanstack/react-query';
import { getSupports, getSupport, replySupport } from './service';
import { supportParams } from './list-params';
import type { SupportListParams } from './types';
export const supportQueries = {
  all: () => ['booking-support'] as const,
  list: (filters: SupportListParams) =>
    queryOptions({
      queryKey: ['booking-support', 'list', supportParams(filters).toString()],
      queryFn: ({ signal }) => getSupports(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
      refetchOnWindowFocus: false
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: ['booking-support', 'detail', id],
      queryFn: ({ signal }) => getSupport(id, signal),
      staleTime: 15_000,
      refetchOnWindowFocus: false
    })
};
export const supportMutations = {
  reply: () =>
    mutationOptions({
      mutationKey: ['booking-support', 'reply'],
      mutationFn: replySupport,
      retry: false
    })
};
