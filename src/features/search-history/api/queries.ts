import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { getSearchHistory, getSearchStatistics } from './service';
import type { HistoryFilters } from './types';
export const historyQueries = {
  all: () => ['search-history'] as const,
  list: (filters: HistoryFilters) =>
    queryOptions({
      queryKey: [...historyQueries.all(), 'list', filters],
      queryFn: ({ signal }) => getSearchHistory(filters, signal),
      placeholderData: keepPreviousData,
      staleTime: 30000,
      refetchOnWindowFocus: false
    }),
  statistics: () =>
    queryOptions({
      queryKey: [...historyQueries.all(), 'statistics'],
      queryFn: ({ signal }) => getSearchStatistics(signal),
      staleTime: 60000,
      refetchOnWindowFocus: false
    })
};
