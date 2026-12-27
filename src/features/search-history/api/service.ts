import { apiClient, toSearchParams } from '@/lib/api-client';
import type {
  HistoryFilters,
  HistoryResponse,
  TSearchHistory,
  TSearchHistoryStatisticsPeriod
} from './types';
async function getHistory<T>(path: string, signal?: AbortSignal) {
  const result = await apiClient<HistoryResponse<T>>('/search-history' + path, { signal });
  if (!result.success) throw new Error(result.message || 'Unable to load search history');
  return result;
}
export function getSearchHistory(filters: HistoryFilters, signal?: AbortSignal) {
  return getHistory<TSearchHistory[]>(
    '?' +
      toSearchParams({
        skip: (filters.page - 1) * filters.limit,
        limit: filters.limit,
        filter: filters.q
      }),
    signal
  );
}
export function getSearchStatistics(signal?: AbortSignal) {
  return getHistory<TSearchHistoryStatisticsPeriod[]>('/statistics', signal);
}
