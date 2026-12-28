import type { ApiListFilter } from '@/components/data-table/api-list-filters';
export const holdFilterDefaults = { q: '', status: 'all' };
export const holdFilters: ApiListFilter<typeof holdFilterDefaults>[] = [
  {
    key: 'q',
    type: 'search',
    label: 'Search booking holds',
    placeholder: 'Agency, email, flight or note...'
  },
  {
    key: 'status',
    type: 'select',
    label: 'Status',
    options: [
      { value: 'all', label: 'All statuses' },
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Disabled' },
      { value: 'expired', label: 'Expired' }
    ]
  }
];
