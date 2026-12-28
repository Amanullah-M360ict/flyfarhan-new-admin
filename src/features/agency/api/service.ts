import type { QueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { handleSessionExpired } from '@/lib/auth/browser-session';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import type { HTTPResponse } from '@/features/flight-booking/api/service';
export const agencyKey = ['agency'] as const;
export async function agencyRequest<T>(path = '', options?: RequestInit) {
  const result = await apiClient<HTTPResponse<T>>('/agency' + path, options);
  if (!result.success) throw new Error(result.message || 'Agency request failed');
  return result;
}
export function invalidateAgencies(client: QueryClient) {
  return Promise.all([
    client.invalidateQueries({ queryKey: agencyKey }),
    client.invalidateQueries({ queryKey: ['overview'] }),
    client.invalidateQueries({
      predicate: (q) =>
        q.queryKey[0] === 'b2b-flight-booking' &&
        ['agencies', 'agency'].includes(String(q.queryKey[1]))
    })
  ]);
}
export async function downloadAgencies(params: URLSearchParams, type: 'pdf' | 'csv') {
  const query = new URLSearchParams(params);
  query.set('skip', '0');
  query.set('limit', '100000');
  query.set('download_type', type);
  const response = await fetch('/api/agency/download?' + query, {
    method: 'POST',
    headers: { 'Content-Type': type === 'pdf' ? 'application/pdf' : 'text/csv' }
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    if (response.status === 401 && isSessionExpired(data)) handleSessionExpired(data);
    throw new Error(data?.message || 'Unable to download agencies');
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'agency-report.' + type;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { buildAgencyListParams } from './list-params';
