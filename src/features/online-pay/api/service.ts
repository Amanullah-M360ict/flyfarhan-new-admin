import { apiClient } from '@/lib/api-client';
import type { OnlineDepositResponse } from './types';
export async function getOnlineDeposits(signal?: AbortSignal) {
  const result = await apiClient<OnlineDepositResponse>('/online-pay', { signal });
  if (!result.success) throw new Error(result.message || 'Unable to load online deposits');
  if (result.data !== undefined && !Array.isArray(result.data))
    throw new Error('Invalid online deposit records');
  return { ...result, data: result.data ?? [] };
}
