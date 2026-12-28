import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import type { AgencyListFilterValues } from '../api/types';
export const agencyPageSizes = [20, 30, 40, 50, 100, 200];
export const agencyFilterDefaults: AgencyListFilterValues = {
  q: '',
  status: '',
  type: '',
  reputation: ''
};
export const agencyFilters = (canList: boolean): ApiListFilter<AgencyListFilterValues>[] => [
  {
    key: 'q',
    type: 'search',
    label: 'Search agencies',
    placeholder: 'Agency name or email...',
    minLength: 5
  },
  {
    key: 'status',
    type: 'tabs',
    label: 'Status',
    className: 'w-auto',
    hidden: !canList,
    options: [
      { value: '', label: 'All' },
      { value: '1', label: 'Active' },
      { value: '0', label: 'Inactive' },
      { value: 'true', label: 'Requested' },
      { value: 'false', label: 'Approved' }
    ]
  },
  {
    key: 'type',
    type: 'select',
    label: 'Sort by',
    hidden: !canList,
    options: [
      { value: '', label: 'Default' },
      { value: 'id', label: 'ID' },
      { value: 'created_at', label: 'Created date' },
      { value: 'name', label: 'Name' },
      { value: 'balance', label: 'Balance' }
    ]
  },
  {
    key: 'reputation',
    type: 'select',
    label: 'Sort order',
    hidden: !canList,
    options: [
      { value: '', label: 'Default order' },
      { value: 'asc', label: 'Ascending' },
      { value: 'desc', label: 'Descending' }
    ]
  }
];
