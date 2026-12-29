import { apiClient } from '@/lib/api-client';
import type { GroupFlight, GroupFlightPayload, GroupFlightsResponse } from './types';

async function groupFlightsRequest<T>(path = '', options?: RequestInit) {
  const result = await apiClient<GroupFlightsResponse<T>>('/group-flights' + path, options);
  if (!result.success) throw new Error(result.message || 'Group flight request failed');
  return result;
}

export function getGroupFlights(signal?: AbortSignal) {
  return groupFlightsRequest<GroupFlight[]>('', { signal });
}

export function createGroupFlight(payload: GroupFlightPayload) {
  return groupFlightsRequest('', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateGroupFlight(id: number, payload: GroupFlightPayload) {
  return groupFlightsRequest('/' + id, { method: 'PATCH', body: JSON.stringify(payload) });
}
