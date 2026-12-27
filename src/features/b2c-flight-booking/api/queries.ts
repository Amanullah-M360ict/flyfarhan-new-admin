import { queryOptions, keepPreviousData, type QueryClient } from '@tanstack/react-query';
import { getBookings, getBooking, getStaff, getProviders } from './service';
import type { BookingFilters } from './types';
export const b2cQueries = {
  all: () => ['b2c-flight-booking'] as const,
  list: (f: BookingFilters) =>
    queryOptions({
      queryKey: ['b2c-flight-booking', 'list', f],
      queryFn: ({ signal }) => getBookings(f, signal),
      placeholderData: keepPreviousData,
      staleTime: 30000,
      refetchOnWindowFocus: false
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: ['b2c-flight-booking', 'detail', id],
      queryFn: ({ signal }) => getBooking(id, signal),
      staleTime: 30000,
      refetchOnWindowFocus: false
    }),
  staff: () =>
    queryOptions({
      queryKey: ['b2c-flight-booking', 'staff'],
      queryFn: ({ signal }) => getStaff(signal),
      staleTime: 300000
    }),
  providers: () =>
    queryOptions({
      queryKey: ['b2c-flight-booking', 'providers'],
      queryFn: ({ signal }) => getProviders(signal),
      staleTime: 300000
    })
};

export function invalidateB2cBookings(client: QueryClient) {
  return client.invalidateQueries({
    predicate: (query) =>
      query.queryKey[0] === 'b2c-flight-booking' &&
      ['list', 'detail'].includes(String(query.queryKey[1]))
  });
}
