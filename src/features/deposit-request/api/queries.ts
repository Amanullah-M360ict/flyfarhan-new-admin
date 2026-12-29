import { queryOptions, mutationOptions, keepPreviousData } from '@tanstack/react-query';
import { getDepositRequests, updateDepositRequest, sendDepositOtp } from './service';
import type { DepositListParams } from './types';
import type { DepositDecision } from '../schema';
import { buildDepositListParams } from './list-params';
export const depositQueries = {
  all: () => ['deposit-request'] as const,
  list: (filters: DepositListParams) =>
    queryOptions({
      queryKey: [...depositQueries.all(), 'list', buildDepositListParams(filters).toString()],
      queryFn: ({ signal }) => getDepositRequests(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30_000,
      refetchOnWindowFocus: false
    })
};
export const depositMutations = {
  update: () =>
    mutationOptions({
      mutationFn: ({ id, body }: { id: number; body: DepositDecision }) =>
        updateDepositRequest(id, body),
      retry: false
    }),
  otp: () => mutationOptions({ mutationFn: sendDepositOtp, retry: false })
};
