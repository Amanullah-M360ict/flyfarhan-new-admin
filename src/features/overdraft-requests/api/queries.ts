import { queryOptions, mutationOptions, keepPreviousData } from '@tanstack/react-query';
import { getRequests, getAllRequests, updateRequest, sendRequestOtp } from './service';
import type { RequestFilters } from './types';
import type { RequestUpdate } from '../schema';
export const requestQueries = {
  all: () => ['overdraft-requests'] as const,
  records: () =>
    queryOptions({
      queryKey: ['overdraft-requests', 'records'],
      queryFn: ({ signal }) => getAllRequests(signal),
      staleTime: 30000,
      refetchOnWindowFocus: false
    }),
  list: (filters: RequestFilters) =>
    queryOptions({
      queryKey: [...requestQueries.all(), 'list', filters],
      queryFn: ({ signal }) => getRequests(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30000,
      refetchOnWindowFocus: false
    })
};
export const requestMutations = {
  update: () =>
    mutationOptions({
      mutationFn: ({ id, body }: { id: number; body: RequestUpdate }) => updateRequest(id, body)
    }),
  otp: () =>
    mutationOptions({
      mutationFn: ({ email, bySMS }: { email: string; bySMS: boolean }) =>
        sendRequestOtp(email, bySMS)
    })
};
