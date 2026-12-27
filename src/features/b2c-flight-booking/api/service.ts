import { apiClient, toSearchParams } from '@/lib/api-client';
import type {
  TB2CFlightBooking,
  TB2CFlightBookingDetails,
  BookingFilters,
  BookingResponse
} from './types';
import type { TAdmins, TFlightAPIList } from '@/features/flight-booking/api/service';
export async function b2cRequest<T>(path: string, options?: RequestInit) {
  const result = await apiClient<BookingResponse<T>>('/b2c-flight-booking' + path, options);
  if (!result.success) throw new Error(result.message || 'B2C booking request failed');
  return result;
}
export function getBookings(f: BookingFilters, signal?: AbortSignal) {
  return b2cRequest<TB2CFlightBooking[]>(
    '?' +
      toSearchParams({
        skip: (f.page - 1) * f.limit,
        limit: f.limit,
        filter: f.q,
        status: f.status,
        airline: f.airline
      }),
    { signal }
  );
}
export function getBooking(id: number, signal?: AbortSignal) {
  return b2cRequest<TB2CFlightBookingDetails>('/' + id, { signal });
}
export function getStaff(signal?: AbortSignal) {
  return b2cRequest<TAdmins[]>('/staff', { signal });
}
export function getProviders(signal?: AbortSignal) {
  return b2cRequest<TFlightAPIList[]>('/providers', { signal });
}
