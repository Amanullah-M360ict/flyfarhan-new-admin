import { queryOptions, mutationOptions, keepPreviousData } from '@tanstack/react-query';
import { getPartials, expirePartialInvoice } from './service';
import type { PartialListParams } from './types';
import { buildPartialListParams } from './list-params';
export const partialQueries = {
  all: () => ['partials'] as const,
  list: (filters: PartialListParams) =>
    queryOptions({
      queryKey: [...partialQueries.all(), 'list', buildPartialListParams(filters).toString()],
      queryFn: ({ signal }) => getPartials(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
      refetchOnWindowFocus: false
    })
};
export const partialMutations = {
  expire: () => mutationOptions({ mutationFn: expirePartialInvoice, retry: false })
};
