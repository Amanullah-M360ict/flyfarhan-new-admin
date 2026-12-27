import { queryOptions } from '@tanstack/react-query';
import { getLookup, getGroupFares, groupFareRequest } from './service';
export const groupFareQueries = {
  lookup: (kind: string, search = '') =>
    queryOptions({
      queryKey: ['group-fare', 'lookup', kind, search],
      queryFn: ({ signal }) => getLookup(kind, search, signal),
      staleTime: 300_000,
      refetchOnWindowFocus: false
    })
};

export const fareListQuery = (filters: import('./types').FareFilters) =>
  queryOptions({
    queryKey: ['group-fare', 'list', filters],
    queryFn: ({ signal }) => getGroupFares(filters, signal),
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
export const fareDetailQuery = (id: number) =>
  queryOptions({
    queryKey: ['group-fare', 'detail', id],
    queryFn: ({ signal }) =>
      groupFareRequest<import('./types').FareDetail>('/' + id + '/v2', { signal }),
    enabled: Number.isSafeInteger(id) && id > 0,
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
export const fareBookingsQuery = (id: number) =>
  queryOptions({
    queryKey: ['group-fare', 'bookings', id],
    queryFn: ({ signal }) =>
      groupFareRequest<import('./booking-types').TGroupFareBooking[]>('/' + id + '/booking', {
        signal
      }),
    enabled: Number.isSafeInteger(id) && id > 0,
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
export function invalidateFares(client: import('@tanstack/react-query').QueryClient) {
  return client.invalidateQueries({
    predicate: (q) =>
      q.queryKey[0] === 'group-fare' &&
      ['list', 'detail', 'bookings'].includes(String(q.queryKey[1]))
  });
}
