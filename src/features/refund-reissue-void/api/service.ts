import { apiClient } from '@/lib/api-client';
import type { HTTPResponse } from '@/features/flight-booking/api/service';
export const requestKey = ['refund-reissue-void'] as const;
export async function requestApi<T>(path: string, options?: RequestInit) {
  const result = await apiClient<HTTPResponse<T>>('/refund-reissue-void' + path, options);
  if (!result.success) throw new Error(result.message || 'Request failed');
  return result;
}
