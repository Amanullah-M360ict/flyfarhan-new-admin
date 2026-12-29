import { apiClient } from '@/lib/api-client';
import type { PartialListParams, PartialsResponse } from './types';
import { buildPartialListParams } from './list-params';
export async function getPartials(filters: PartialListParams, signal?: AbortSignal) {
  const result = await apiClient<PartialsResponse>('/partials?' + buildPartialListParams(filters), {
    signal
  });
  if (result.success === false)
    throw new Error(result.message || 'Unable to load partial payments');
  if (result.data !== undefined && !Array.isArray(result.data))
    throw new Error('Invalid partial payment records');
  return result;
}
export async function expirePartialInvoice(id: number) {
  const result = await apiClient<{ success: boolean; message?: string }>('/partials/' + id, {
    method: 'PATCH',
    body: JSON.stringify({ is_expired: true })
  });
  if (!result.success) throw new Error(result.message || 'Unable to expire invoice');
  return result;
}
