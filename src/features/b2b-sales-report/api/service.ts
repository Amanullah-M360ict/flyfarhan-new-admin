import { apiClient, ApiClientError } from '@/lib/api-client';
import { handleSessionExpired } from '@/lib/auth/browser-session';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import type { SalesListParams, TB2BSalesReportResponse } from './types';
import { buildSalesParams, validSalesDateRange } from './list-params';
export async function getSalesReport(filters: SalesListParams, signal?: AbortSignal) {
  const result = await apiClient<TB2BSalesReportResponse>(
    '/b2b-sales-report?' + buildSalesParams(filters),
    { signal }
  );
  if (!result.success) throw new Error(result.message || 'Unable to load B2B sales report');
  if (!result.data || !Array.isArray(result.data.sales))
    throw new Error('Invalid B2B sales report response');
  return result;
}
export async function downloadSalesReport(filters: SalesListParams) {
  if (!validSalesDateRange(filters.start_date, filters.end_date))
    throw new Error('Choose a valid report date range.');
  const params = buildSalesParams(filters, true),
    response = await fetch('/api/b2b-sales-report/download?' + params);
  if (!response.ok || response.headers.get('Content-Type')?.includes('application/json')) {
    const result = await response.json().catch(() => null);
    if (response.status === 401 && isSessionExpired(result)) handleSessionExpired(result);
    throw new ApiClientError(
      typeof result?.message === 'string' ? result.message : 'Sales report download failed',
      response.status,
      typeof result?.code === 'string' ? result.code : undefined
    );
  }
  const blob = await response.blob(),
    url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'b2b-sales-report_' + filters.start_date + '_to_' + filters.end_date + '.xlsx';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function getGroupFareSalesReport(filters: SalesListParams, signal?: AbortSignal) {
  const result = await apiClient<import('./types').TGroupFareSalesReportResponse>(
    '/b2b-sales-report?' + buildSalesParams(filters, false, 'group-fare') + '&report=group-fare',
    { signal }
  );
  if (!result.success) throw new Error(result.message || 'Unable to load group fare sales report');
  if (!result.data || !Array.isArray(result.data.sales))
    throw new Error('Invalid group fare sales report response');
  return result;
}
