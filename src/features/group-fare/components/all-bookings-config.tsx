'use client';
import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
import { groupBookingStatuses } from '../booking-format';
import { LookupSelect } from './lookup';
export const allBookingsDefaults = { agency_id: '', api_name: '', status: 'all' };
export const allBookingsFilters: ApiListFilter<typeof allBookingsDefaults>[] = [
  {
    key: 'agency_id',
    type: 'custom',
    label: 'Agency',
    className: 'w-full sm:w-64',
    render: ({ value, onChange }) => <PaginatedAgencySelect value={value} onChange={onChange} />
  },
  {
    key: 'api_name',
    type: 'custom',
    label: 'Vendor',
    render: ({ value, onChange }) => (
      <LookupSelect
        kind='vendors'
        label='All vendors'
        value={value}
        onSelect={(vendor) => onChange(vendor.api || '')}
        onClear={() => onChange('')}
      />
    )
  },
  {
    key: 'status',
    type: 'tabs',
    label: 'Booking status',
    className: 'w-auto',
    options: groupBookingStatuses
  }
];
