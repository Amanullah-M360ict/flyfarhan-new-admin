import { apiClient } from '@/lib/api-client';
import type { AgencyBalance, AgencyRequest, DashboardData } from './types';

async function overviewGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const result = await apiClient<{ success: boolean; data?: T; message?: string }>(path, {
    signal,
    cache: 'no-store'
  });
  if (!result.success || result.data === undefined)
    throw new Error(result.message || 'Unable to load dashboard data');
  return result.data;
}

export const getDashboard = (signal?: AbortSignal) =>
  overviewGet<DashboardData>('/overview/dashboard', signal);
export const getAgencyRequests = (signal?: AbortSignal) =>
  overviewGet<AgencyRequest[]>('/overview/agency-requests', signal);
export const getAgencyBalances = (signal?: AbortSignal) =>
  overviewGet<AgencyBalance>('/overview/agency-balances', signal);
