import { queryOptions, mutationOptions, keepPreviousData } from '@tanstack/react-query';
import { getHotelBookings, getHotelBooking, updateHotelStatus } from './service';
import type { HotelFilters } from './types';
export const hotelQueries = {
  all: () => ['hotel-booking'] as const,
  list: (filters: HotelFilters) =>
    queryOptions({
      queryKey: [...hotelQueries.all(), 'list', filters],
      queryFn: ({ signal }) => getHotelBookings(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30000,
      refetchOnWindowFocus: false
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: [...hotelQueries.all(), 'detail', id],
      queryFn: ({ signal }) => getHotelBooking(id, signal),
      staleTime: 30000,
      refetchOnWindowFocus: false
    })
};
export const hotelMutations = {
  status: () =>
    mutationOptions({
      mutationFn: ({ id, status }: { id: number; status: string }) => updateHotelStatus(id, status)
    })
};
