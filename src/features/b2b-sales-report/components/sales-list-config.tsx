import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
import { LookupSelect } from '@/features/group-fare/components/lookup';
import type { SalesFilters } from '../api/types';
export const salesFilters = (
  values: SalesFilters,
  providers: { api: string }[],
  providersLoading: boolean,
  group = false
): ApiListFilter<SalesFilters>[] => [
  {
    key: 'start_date',
    type: 'date',
    label: group ? 'Travel date from' : 'Start date',
    max: values.end_date || undefined
  },
  {
    key: 'end_date',
    type: 'date',
    label: group ? 'Travel date to' : 'End date',
    min: values.start_date || undefined
  },
  {
    key: 'agency_id',
    type: 'custom',
    label: 'Agency',
    className: 'w-full sm:w-56',
    render: (props) => <PaginatedAgencySelect {...props} clearLabel='All agencies' />
  },
  {
    key: 'api_name',
    type: 'select',
    label: group ? 'Vendor' : 'API provider',
    disabled: providersLoading,
    options: [
      { value: '', label: providersLoading ? 'Loading...' : group ? 'All vendors' : 'All APIs' },
      ...providers.map((item) => ({ value: item.api, label: item.api }))
    ]
  },
  ...(!group
    ? [
        {
          key: 'airline_code' as const,
          type: 'custom' as const,
          label: 'Airline',
          className: 'w-full sm:w-56',
          render: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
            <LookupSelect
              kind='airlines'
              label='All airlines'
              value={value}
              onClear={() => onChange('')}
              onSelect={(item) => onChange(item.code || item.iata_code || '')}
            />
          )
        }
      ]
    : [])
];
