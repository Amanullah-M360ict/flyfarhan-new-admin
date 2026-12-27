import { apiClient, toSearchParams } from '@/lib/api-client';
import type { HotelResponse, HotelFilters, THotelBookings, IHotelBookingDetails } from './types';
async function hotelRequest<T>(path: string, options?: RequestInit) {
  const result = await apiClient<HotelResponse<T>>('/hotel-booking' + path, options);
  if (!result.success) throw new Error(result.message || 'Hotel booking request failed');
  return result;
}
export function getHotelBookings(filters: HotelFilters, signal?: AbortSignal) {
  return hotelRequest<THotelBookings[]>(
    '?' + toSearchParams({ skip: (filters.page - 1) * filters.limit, limit: filters.limit }),
    { signal }
  );
}
export function getHotelBooking(id: number, signal?: AbortSignal) {
  return hotelRequest<IHotelBookingDetails>('/' + id, { signal });
}
export function updateHotelStatus(id: number, status: string) {
  return hotelRequest<void>('/' + id, { method: 'PUT', body: JSON.stringify({ status }) });
}
