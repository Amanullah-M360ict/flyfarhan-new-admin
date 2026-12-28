import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { LookupSelect } from './lookup';
export const fareFilterDefaults = {
  type: '',
  status: 'true',
  origin: '',
  destination: '',
  from_date: '',
  before_date: ''
};
export const fareFilters: ApiListFilter<typeof fareFilterDefaults>[] = [
  {
    key: 'type',
    label: 'Flight type',
    type: 'select',
    options: [
      { value: '', label: 'All types' },
      { value: 'ONE_WAY', label: 'One way' },
      { value: 'ROUND_TRIP', label: 'Round trip' },
      { value: 'MULTI_CITY', label: 'Multi city' }
    ]
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'all', label: 'All statuses' },
      { value: 'true', label: 'Active' },
      { value: 'false', label: 'Inactive' }
    ]
  },
  ...(['origin', 'destination'] as const).map((key) => ({
    key,
    label: key === 'origin' ? 'Origin' : 'Destination',
    type: 'custom' as const,
    render: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
      <LookupSelect
        kind='airports'
        label={key === 'origin' ? 'Any origin' : 'Any destination'}
        value={value}
        compactValue
        onClear={() => onChange('')}
        onSelect={(item) => onChange(item.iata_code || '')}
      />
    )
  })),
  { key: 'from_date', label: 'From date', type: 'date' },
  { key: 'before_date', label: 'Before date', type: 'date' }
];
