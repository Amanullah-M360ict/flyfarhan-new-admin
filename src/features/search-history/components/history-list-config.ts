import type { ApiListFilter } from '@/components/data-table/api-list-filters';
export const historyDefaults = { q: '' };
export const historyPageSizes = [15, 20, 30, 50, 100, 200];
export const historyFilters: ApiListFilter<typeof historyDefaults>[] = [
  { key: 'q', type: 'search', label: 'Search agencies', placeholder: 'Search agency name...' }
];
