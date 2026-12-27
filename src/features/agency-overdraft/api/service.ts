import { apiClient, toSearchParams } from '@/lib/api-client';
import { agencyRequest } from '@/features/agency/api/service';
import type {
  Overdraft,
  OverdraftFilters,
  OverdraftResponse,
  CreateOverdraft,
  UpdateOverdraft
} from './types';
async function overdraftRequest<T>(path: string, options?: RequestInit) {
  const result = await apiClient<OverdraftResponse<T>>('/agency-overdraft' + path, options);
  if (!result.success) throw new Error(result.message || 'Overdraft request failed');
  return result;
}
export function getOverdrafts(filters: OverdraftFilters, signal?: AbortSignal) {
  return overdraftRequest<Overdraft[]>(
    '?' +
      toSearchParams({
        skip: (filters.page - 1) * filters.limit,
        limit: filters.limit,
        agency_id: filters.agency_id,
        status: filters.status,
        type: filters.type,
        from_date: filters.from_date,
        to_date: filters.to_date
      }),
    { signal }
  );
}
export function createOverdraft(value: CreateOverdraft) {
  return overdraftRequest('', { method: 'POST', body: JSON.stringify(value) });
}
export function updateOverdraft(id: number, value: UpdateOverdraft) {
  return overdraftRequest('/' + id, { method: 'PATCH', body: JSON.stringify(value) });
}
export function sendOverdraftOtp(email: string, bySMS = false) {
  return agencyRequest('/otp', {
    method: 'POST',
    body: JSON.stringify({ email, type: 'agency_overdraft', bySMS })
  });
}
