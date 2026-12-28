import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { airlineStatusLabels } from '../external-status';
export const requestDefaults = { q: '', type: '', status: '', flightAPIID: '', airlineStatus: '' };
export const requestFilters: ApiListFilter<typeof requestDefaults>[] = [
  {
    key: 'type',
    type: 'tabs',
    label: 'Request type',
    className: 'w-auto',
    options: [
      { value: '', label: 'All requests' },
      { value: 'REFUND', label: 'Refund' },
      { value: 'REISSUE', label: 'Reissue' },
      { value: 'VOID', label: 'Void' }
    ]
  },
  { key: 'q', type: 'search', label: 'Search requests', placeholder: 'Search PNR or agency...' },
  {
    key: 'status',
    type: 'select',
    label: 'Portal status',
    options: [
      { value: '', label: 'All statuses' },
      ...['INITIATED', 'PROCESSING', 'COMPLETED', 'REJECTED'].map((value) => ({
        value,
        label: value
      }))
    ]
  },
  {
    key: 'airlineStatus',
    type: 'select',
    label: 'Airline status',
    options: [
      { value: '', label: 'All airline statuses' },
      ...Object.entries(airlineStatusLabels).map(([value, label]) => ({ value, label })),
      { value: 'missing', label: 'Not recorded' },
      { value: 'recorded', label: 'Any recorded status' }
    ]
  }
];
