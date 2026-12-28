import type { ApiListFilter } from '@/components/data-table/api-list-filters';
export const overdraftRequestDefaults = { q: '', status: '' };
export const requestPageSizes = [20, 30, 40, 50, 100];
export const overdraftRequestFilters: ApiListFilter<typeof overdraftRequestDefaults>[] = [
  { key: 'q', type: 'search', label: 'Search agencies', placeholder: 'Search agency name...' },
  {
    key: 'status',
    type: 'select',
    label: 'Request status',
    options: [
      { value: '', label: 'All statuses' },
      { value: 'PENDING', label: 'Pending' },
      { value: 'APPROVED', label: 'Approved' },
      { value: 'REJECTED', label: 'Rejected' }
    ]
  }
];
