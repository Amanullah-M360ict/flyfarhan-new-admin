import { queryOptions, mutationOptions } from '@tanstack/react-query';
import { readCommission, mutateCommission } from './service';
import type { CommissionSet, CommissionDetail, Vendor, Balance, Rule } from './types';
export const commissionQueries = {
  sets: () =>
    queryOptions({
      queryKey: ['commission-set', 'sets'],
      queryFn: ({ signal }) => readCommission<CommissionSet[]>('', signal),
      staleTime: 60_000,
      refetchOnWindowFocus: false
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: ['commission-set', 'detail', id],
      queryFn: ({ signal }) => readCommission<CommissionDetail>(String(id), signal),
      staleTime: 60_000,
      refetchOnWindowFocus: false
    }),
  vendors: () =>
    queryOptions({
      queryKey: ['commission-set', 'vendors'],
      queryFn: ({ signal }) => readCommission<Vendor[]>('vendors', signal),
      staleTime: 300_000,
      refetchOnWindowFocus: false
    }),
  balance: () =>
    queryOptions({
      queryKey: ['commission-set', 'balance'],
      queryFn: ({ signal }) => readCommission<Balance>('balance', signal),
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: false
    }),
  rules: (path: string) =>
    queryOptions({
      queryKey: ['commission-set', 'rules', path.split('?')[0], path.split('?')[1] ?? ''],
      queryFn: ({ signal }) => readCommission<Rule[]>(path, signal),
      staleTime: 60_000,
      refetchOnWindowFocus: false
    }),
  tax: (id: number, ruleId: number) =>
    queryOptions({
      queryKey: ['commission-set', 'tax-detail', id, ruleId],
      queryFn: ({ signal }) => readCommission<Rule>('tax/' + id + '/' + ruleId, signal),
      staleTime: 0,
      refetchOnWindowFocus: false
    })
};
export const commissionMutations = {
  save: () =>
    mutationOptions({
      mutationKey: ['commission-set', 'save'],
      mutationFn: mutateCommission,
      retry: false
    })
};
