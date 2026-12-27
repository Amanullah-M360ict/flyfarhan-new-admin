import { apiClient } from '@/lib/api-client';
import type { Result, Lookup } from './types';
export async function groupFareRequest<T>(path: string, options?: RequestInit) {
  const result = await apiClient<Result<T>>('/group-fare' + path, options);
  if (!result.success) throw new Error(result.message || 'Group fare request failed');
  return result;
}
export function getLookup(kind: string, search: string, signal?: AbortSignal) {
  const query = new URLSearchParams({
    skip: '0',
    limit: '100',
    ...(kind === 'countries' ? { status: 'true' } : {}),
    ...(search ? { name: search.toUpperCase() } : {})
  });
  return groupFareRequest<Lookup[]>('/' + kind + '?' + query, { signal });
}

export function getGroupFares(filters: import('./types').FareFilters, signal?: AbortSignal) {
  const params = new URLSearchParams({
    dashboardView: 'true',
    skip: String((filters.page - 1) * filters.limit),
    limit: String(filters.limit)
  });
  for (const key of ['type', 'origin', 'destination', 'from_date', 'before_date'] as const)
    if (filters[key]) params.set(key, filters[key]);
  if (filters.status === 'true' || filters.status === 'false')
    params.set('is_active', filters.status);
  return groupFareRequest<import('./types').TGroupFare[]>('?' + params, { signal });
}
export async function downloadFareReport(id?: number) {
  const response = await fetch(
    '/api/group-fare/' + (id ? id + '/report/download' : 'report/active/download')
  );
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    const { isSessionExpired } = await import('@/lib/auth/session-expiry');
    if (response.status === 401 && isSessionExpired(result)) {
      const { handleSessionExpired } = await import('@/lib/auth/browser-session');
      handleSessionExpired(result);
    }
    throw new Error(result?.message || 'Unable to download report');
  }
  const url = URL.createObjectURL(await response.blob());
  const anchor = document.createElement('a');
  anchor.href = url;
  const disposition = response.headers.get('Content-Disposition');
  const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  let filename = disposition?.match(/filename="?([^";]+)"?/i)?.[1];
  if (encoded) {
    try {
      filename = decodeURIComponent(encoded);
    } catch {}
  }
  anchor.download =
    filename || (id ? 'group-fare-' + id + '-report.csv' : 'active-group-fare-report.csv');
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
