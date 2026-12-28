import type { ApiListFilter } from '@/components/data-table/api-list-filters';
export const failedFilterDefaults = {
  agency_id: '',
  api: '',
  search_id: '',
  flight_id: '',
  recovered: ''
};
export const failedFilters: ApiListFilter<typeof failedFilterDefaults>[] = [
  ...(['agency_id', 'api', 'search_id', 'flight_id'] as const).map((key) => ({
    key,
    label: {
      agency_id: 'Agency ID',
      api: 'Provider',
      search_id: 'Search ID',
      flight_id: 'Flight ID'
    }[key],
    type: 'text' as const
  })),
  {
    key: 'recovered',
    label: 'Recovery status',
    type: 'select',
    options: [
      { value: '', label: 'All recovery states' },
      { value: 'false', label: 'Not recovered' },
      { value: 'true', label: 'Recovered' }
    ]
  }
];
