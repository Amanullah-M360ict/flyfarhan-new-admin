'use client';
import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
export const invoiceDefaults = { status: '', flightAPIID: '' };
export const invoiceFilters: ApiListFilter<typeof invoiceDefaults>[] = [
  {
    key: 'status',
    type: 'tabs',
    label: 'Balance status',
    className: 'w-auto',
    options: [
      { value: '', label: 'All' },
      { value: 'true', label: 'Due' },
      { value: 'false', label: 'Clear' }
    ]
  },
  {
    key: 'flightAPIID',
    type: 'custom',
    label: 'Agency',
    className: 'w-full sm:w-64',
    render: ({ value, onChange }) => <PaginatedAgencySelect value={value} onChange={onChange} />
  }
];
