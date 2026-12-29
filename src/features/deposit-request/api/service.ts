import { apiClient, ApiClientError } from '@/lib/api-client';
import { handleSessionExpired } from '@/lib/auth/browser-session';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import type { DepositResponse, DepositRequest, DepositListParams, DepositFilters } from './types';
import type { DepositDecision } from '../schema';
import { buildDepositListParams, buildDepositReportParams } from './list-params';
import { dhakaDate } from '@/features/overview/utils/format';
async function depositApi<T>(path: string, options?: RequestInit) {
  const result = await apiClient<DepositResponse<T>>('/deposit-request' + path, options);
  if (!result.success) throw new Error(result.message || 'Deposit request failed');
  return result;
}
export const getDepositRequests = (filters: DepositListParams, signal?: AbortSignal) =>
  depositApi<DepositRequest[]>('?' + buildDepositListParams(filters), { signal });
export const updateDepositRequest = (id: number, body: DepositDecision) =>
  depositApi<void>('/' + id, { method: 'PATCH', body: JSON.stringify(body) });
export const sendDepositOtp = (bySMS: boolean) =>
  depositApi<void>('/otp', { method: 'POST', body: JSON.stringify({ bySMS }) });
export async function downloadDepositReport(filters: DepositFilters) {
  const params = buildDepositReportParams(filters, dhakaDate());
  const response = await fetch('/api/deposit-request/download?' + params);
  if (!response.ok || response.headers.get('Content-Type')?.includes('application/json')) {
    const result = await response.json().catch(() => null);
    if (response.status === 401 && isSessionExpired(result)) handleSessionExpired(result);
    throw new ApiClientError(
      typeof result?.message === 'string' ? result.message : 'Unable to download deposit report',
      response.status,
      typeof result?.code === 'string' ? result.code : undefined
    );
  }
  const blob = await response.blob(),
    url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download =
    'deposit-report_' +
    params.get('last_date_from') +
    '_to_' +
    params.get('last_date_to') +
    '.xlsx';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
