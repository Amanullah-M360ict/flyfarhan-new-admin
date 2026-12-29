import { apiClient } from '@/lib/api-client';
import type { GroupCountry, GroupCountryPayload, GroupCountryResponse } from './types';

async function groupCountryRequest<T>(path = '', options?: RequestInit) {
  const result = await apiClient<GroupCountryResponse<T>>('/group-country' + path, options);
  if (!result.success) throw new Error(result.message || 'Group country request failed');
  return result;
}

export function getGroupCountries(signal?: AbortSignal) {
  return groupCountryRequest<GroupCountry[]>('', { signal });
}

export function createGroupCountry(payload: GroupCountryPayload) {
  return groupCountryRequest('', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateGroupCountry(id: number, payload: GroupCountryPayload) {
  return groupCountryRequest('/' + id, { method: 'PATCH', body: JSON.stringify(payload) });
}