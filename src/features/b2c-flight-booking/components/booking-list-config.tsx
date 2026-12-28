'use client';
import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { bookingStatuses } from '../api/types';
import { AirlineFilter } from './airline-filter';
export const b2cBookingDefaults = { q: '', reputation: '', status: '' };
export const b2cPageSizes = [15, 20, 30, 50, 100];
export const b2cBookingFilters = (
  airlines: string[]
): ApiListFilter<typeof b2cBookingDefaults>[] => [
  {
    key: 'q',
    type: 'search',
    label: 'Search bookings',
    placeholder: 'PNR, booking or customer...'
  },
  { key: 'reputation', type: 'select', label: 'Booking status', options: bookingStatuses },
  {
    key: 'status',
    type: 'custom',
    label: 'Airlines',
    render: ({ value, onChange }) => (
      <AirlineFilter options={airlines} value={value} onChange={onChange} />
    )
  }
];
