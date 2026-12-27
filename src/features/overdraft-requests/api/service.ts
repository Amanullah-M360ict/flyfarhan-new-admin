import { apiClient, toSearchParams } from '@/lib/api-client';
import { agencyRequest } from '@/features/agency/api/service';
import type { OverdraftRequest, RequestFilters, RequestResponse } from './types';
import type { RequestUpdate } from '../schema';
async function requestApi<T>(path: string, options?: RequestInit) {
  const result = await apiClient<RequestResponse<T>>('/overdraft-requests' + path, options);
  if (!result.success) throw new Error(result.message || 'Overdraft request failed');
  return result;
}
export function getRequests(filters: RequestFilters, signal?: AbortSignal) {
  return requestApi<OverdraftRequest[]>(
    '?' + toSearchParams({ skip: (filters.page - 1) * filters.limit, limit: filters.limit }),
    { signal }
  );
}
export function updateRequest(id: number, body: RequestUpdate) {
  return requestApi('/' + id, { method: 'PATCH', body: JSON.stringify(body) });
}
export function sendRequestOtp(email: string, bySMS: boolean) {
  return agencyRequest('/otp', {
    method: 'POST',
    body: JSON.stringify({ email, type: 'agency_overdraft_request', bySMS })
  });
}

export function getAllRequests(signal?: AbortSignal) {
  return requestApi<OverdraftRequest[]>('?all=true', { signal });
}
