'use client';
import { Button } from '@/components/ui/button';
import { DataTableDateFilter, type FilterOption } from '@/components/data-table/api-table-filters';
import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { dhakaDate } from '@/features/overview/utils/format';
export const bookingDefaults = {
  q: '',
  reputation: '',
  status: '',
  flightAPIID: '',
  flight_date: ''
};
export const bookingPageSizes = [10, 20, 50, 100];
export const bookingFilters = (
  airlines: FilterOption[],
  providers: { api: string }[]
): ApiListFilter<typeof bookingDefaults>[] => {
  const today = dhakaDate(),
    tomorrow = new Date(new Date(today + 'T00:00:00Z').getTime() + 86_400_000)
      .toISOString()
      .slice(0, 10);
  return [
    {
      key: 'q',
      type: 'search',
      label: 'Search bookings',
      placeholder: 'Search PNR, Agency, User...',
      className: 'w-full sm:w-[220px]',
      debounceMs: 400
    },
    {
      key: 'reputation',
      type: 'tabs',
      label: 'Status',
      hideLabel: true,
      className: 'min-w-0 max-w-full',
      options: [
        { value: '', label: 'All' },
        { value: 'pending', label: 'Pending' },
        { value: 'booked', label: 'Hold' },
        { value: 'processing', label: 'Processing' },
        { value: 'issued', label: 'Issued' },
        { value: 'booking-cancelled', label: 'Cancelled' },
        { value: 'cancel_requested', label: 'Cancel requested' }
      ]
    },
    {
      key: 'status',
      type: 'select',
      label: 'Airline',
      hideLabel: true,
      className: 'w-28',
      options: [{ value: '', label: 'Airlines' }, ...airlines]
    },
    {
      key: 'flightAPIID',
      type: 'select',
      label: 'API provider',
      hideLabel: true,
      className: 'w-32',
      options: [
        { value: '', label: 'API Provider' },
        ...providers.map((provider) => ({ value: provider.api, label: provider.api }))
      ]
    },
    {
      key: 'flight_date',
      type: 'custom',
      label: 'Flight date',
      hideLabel: true,
      className: 'w-auto max-w-full',
      render: ({ value, onChange }) => (
        <div className='flex flex-wrap items-center gap-1.5'>
          <Button
            size='sm'
            variant={value === today ? 'default' : 'outline'}
            onClick={() => onChange(value === today ? '' : today)}
          >
            Today Flight
          </Button>
          <div className='w-28'>
            <DataTableDateFilter label='Flight date' value={value} onChange={onChange} />
          </div>
          <Button
            size='sm'
            variant={value === tomorrow ? 'default' : 'outline'}
            onClick={() => onChange(value === tomorrow ? '' : tomorrow)}
          >
            Tomorrow Flight
          </Button>
        </div>
      )
    }
  ];
};
