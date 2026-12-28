'use client';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { statusOptions, typeOptions } from '../api/types';
export const overdraftDefaults = {
  agency_id: '',
  status: '',
  type: '',
  from_date: '',
  to_date: ''
};
export const overdraftPageSizes = [20, 30, 40, 50, 100];
export const overdraftFilters = (
  values: typeof overdraftDefaults
): ApiListFilter<typeof overdraftDefaults>[] => [
  {
    key: 'agency_id',
    type: 'custom',
    label: 'Agency',
    render: ({ value, onChange }) => <PaginatedAgencySelect value={value} onChange={onChange} />
  },
  { key: 'status', type: 'select', label: 'Status', options: statusOptions },
  { key: 'type', type: 'select', label: 'Type', options: typeOptions },
  { key: 'from_date', type: 'date', label: 'From date', max: values.to_date },
  { key: 'to_date', type: 'date', label: 'To date', min: values.from_date }
];
