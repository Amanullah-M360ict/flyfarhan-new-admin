import type { QueryClient } from '@tanstack/react-query';
import { apiClient, toSearchParams } from '@/lib/api-client';
import type {
  TB2BFlightBooking,
  TB2BFlightBookingDetails,
  FailedBookingListItem,
  FailedBookingDetail,
  FareReloadResult
} from './types';

export type HTTPResponse<T> = { success: boolean; data?: T; message?: string; total?: number };
export type TFlightAPIList = { id: number; api: string; logo: string };
export type IAgency = {
  id: number;
  agency_name: string;
  agency_logo?: string;
  email?: string;
  phone?: string;
};
export type TAdmins = {
  id: number;
  username: string;
  email: string;
  phone_number: string;
  photo: string;
  role: string;
  status: boolean;
};
export type BookingFilters = {
  page: number;
  limit: number;
  q?: string;
  reputation?: string;
  status?: string;
  flightAPIID?: string;
  flight_date?: string;
};
export const bookingKey = ['b2b-flight-booking'] as const;
export function invalidateBookingRecords(client: QueryClient) {
  return client.invalidateQueries({
    predicate: (query) =>
      query.queryKey[0] === bookingKey[0] &&
      ['list', 'detail', 'failed', 'failed-list'].includes(String(query.queryKey[1]))
  });
}
const base = '/flight-booking';

export async function bookingRequest<T>(path = '', options?: RequestInit) {
  const result = await apiClient<HTTPResponse<T>>(base + path, options);
  if (!result.success) throw new Error(result.message || 'Booking request failed');
  return result;
}
export function GetB2BFlightBookingList(filters: BookingFilters, signal?: AbortSignal) {
  return bookingRequest<TB2BFlightBooking[]>(
    '?' +
      toSearchParams({
        skip: (filters.page - 1) * filters.limit,
        limit: filters.limit,
        filter: filters.q,
        status: filters.reputation,
        airline: filters.status,
        api_provider: filters.flightAPIID,
        flight_date: filters.flight_date
      }),
    { signal }
  );
}
export function b2bFlightBookingDetails(id: string, signal?: AbortSignal) {
  return bookingRequest<TB2BFlightBookingDetails>('/' + encodeURIComponent(id), { signal });
}
export function GetFlightAPIList(signal?: AbortSignal) {
  return bookingRequest<TFlightAPIList[]>('/providers', { signal });
}
export function GetAllStaff(signal?: AbortSignal) {
  return bookingRequest<TAdmins[]>('/staff', { signal });
}
export function GetAgencyList(
  params: { page?: number; limit?: number; agency_name?: string } = {},
  signal?: AbortSignal
) {
  const limit = params.limit ?? 20;
  return bookingRequest<IAgency[]>(
    '/agencies?' +
      toSearchParams({ skip: ((params.page ?? 1) - 1) * limit, limit, name: params.agency_name }),
    { signal }
  );
}
export function GetFailedB2BFlightBookings(
  params: Record<string, string | number | undefined>,
  signal?: AbortSignal
) {
  const limit = Number(params.limit) || 20;
  return bookingRequest<FailedBookingListItem[]>(
    '/failed?' +
      toSearchParams({
        ...params,
        page: undefined,
        limit,
        skip: (Number(params.page || 1) - 1) * limit
      }),
    { signal }
  );
}
export function GetFailedB2BFlightBooking(id: number, signal?: AbortSignal) {
  return bookingRequest<FailedBookingDetail>('/failed/' + id, { signal });
}
function post<T>(path: string, body?: unknown) {
  return bookingRequest<T>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}
export function UpdateFlightBooking(body: unknown, id: number) {
  return post<void>('/' + id, body);
}
export function CreateManualBooking(body: unknown) {
  return post<{ id: number }>('/manual-booking', body);
}
export function GetPNRDetails(body: { agency_id: number; pnr: string; gds: string }) {
  return post<import('./types').PnrImportData>('/pnr-details', body);
}
export function ReloadFareB2bFlightBooking(id: number) {
  return post<FareReloadResult>('/' + id + '/fare-reload');
}
export function RefreshB2bFlightBooking(id: number) {
  return post<void>('/' + id + '/refresh');
}
export function assignStaff(id: number, staffId: number) {
  return post<void>('/' + id + '/assign-staff', { staff_id: staffId });
}
export function cancelBooking(id: number) {
  return bookingRequest<void>('/' + id, { method: 'DELETE' });
}
export function sendTicket(id: number, body: unknown) {
  return post<void>('/' + id + '/ticket-pdf/send', body);
}
