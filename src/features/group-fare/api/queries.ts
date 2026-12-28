import { infiniteQueryOptions, mutationOptions, queryOptions } from '@tanstack/react-query';
import {
  getAllGroupBookings,
  getLookup,
  getGroupFares,
  groupFareRequest,
  getBookingHolds,
  updateBookingHold,
  createBookingHold
} from './service';
import type { BookingHoldCreatePayload, BookingHoldUpdatePayload } from './booking-hold-types';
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
export const activeFareOptionsQuery = (search = '') =>
  infiniteQueryOptions({
    queryKey: ['group-fare', 'fare-options', search] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getGroupFares(
        {
          page: pageParam,
          limit: 100,
          search,
          type: '',
          origin: '',
          destination: '',
          status: 'true',
          from_date: '',
          before_date: ''
        },
        signal
      ),
    getNextPageParam: (lastPage, pages) => {
      const rows = lastPage.data ?? [];
      if (!rows.length) return undefined;
      if (pages.length > 1) {
        const previousIds = new Set(
          pages.slice(0, -1).flatMap((page) => (page.data ?? []).map((row) => row.id))
        );
        if (rows.every((row) => previousIds.has(row.id))) return undefined;
      }
      if (
        lastPage.total !== undefined &&
        pages.reduce((sum, page) => sum + (page.data?.length ?? 0), 0) >= Number(lastPage.total)
      )
        return undefined;
      return rows.length < 100 ? undefined : pages.length + 1;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
export const bookingHoldsQuery = (filters: import('./booking-hold-types').BookingHoldFilters) =>
  queryOptions({
    queryKey: ['group-fare', 'holds', filters] as const,
    queryFn: ({ signal }) => getBookingHolds(filters, signal),
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
export const bookingHoldMutations = {
  create: () =>
    mutationOptions({
      mutationKey: ['group-fare', 'holds', 'create'],
      retry: false,
      mutationFn: (payload: BookingHoldCreatePayload) => createBookingHold(payload)
    }),
  update: () =>
    mutationOptions({
      mutationKey: ['group-fare', 'holds', 'update'],
      retry: false,
      mutationFn: ({ id, values }: { id: number; values: BookingHoldUpdatePayload }) =>
        updateBookingHold(id, values)
    })
};
export function invalidateFares(client: import('@tanstack/react-query').QueryClient) {
  return client.invalidateQueries({
    predicate: (q) =>
      q.queryKey[0] === 'group-fare' &&
      [
        'list',
        'detail',
        'bookings',
        'holds',
        'fare-options',
        'all-bookings',
        'booking-detail',
        'ticket'
      ].includes(String(q.queryKey[1]))
  });
}

export const allGroupBookingsQuery = (filters: import('./all-bookings-types').AllBookingsFilters) =>
  queryOptions({
    queryKey: ['group-fare', 'all-bookings', filters],
    queryFn: ({ signal }) => getAllGroupBookings(filters, signal),
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
export const groupBookingDetailQuery = (id: number) =>
  queryOptions({
    queryKey: ['group-fare', 'booking-detail', id],
    queryFn: ({ signal }) =>
      groupFareRequest<import('./all-bookings-types').GroupBookingDetail>('/booking/' + id, {
        signal
      }),
    enabled: Number.isSafeInteger(id) && id > 0,
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
export const groupTicketQuery = (fareId: number) =>
  queryOptions({
    queryKey: ['group-fare', 'ticket', fareId],
    queryFn: ({ signal }) =>
      groupFareRequest<import('./all-bookings-types').GroupTicketInfo>('/' + fareId + '/ticket', {
        signal
      }),
    enabled: Number.isSafeInteger(fareId) && fareId > 0,
    staleTime: 30_000,
    refetchOnWindowFocus: false
  });
