import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { accountTypes } from '../api/types';
export const accountDefaults = { q: '', status: '' };
export const accountFilters: ApiListFilter<typeof accountDefaults>[] = [
  {
    key: 'q',
    type: 'search',
    label: 'Search accounts',
    placeholder: 'Search by account...',
    debounceMs: 350
  },
  {
    key: 'status',
    type: 'tabs',
    label: 'Account type',
    hideLabel: true,
    className: 'w-auto',
    options: [{ value: '', label: 'All' }, ...accountTypes]
  }
];
