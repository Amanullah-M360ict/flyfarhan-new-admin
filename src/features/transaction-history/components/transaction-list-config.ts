import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import type { TransactionFilters } from '../api/types';
export const transactionFilters: ApiListFilter<TransactionFilters>[] = [
  {
    key: 'filter',
    type: 'search',
    label: 'Agency',
    placeholder: 'Search agency name...',
    debounceMs: 400,
    hideLabel: true
  },
  {
    key: 'type',
    type: 'tabs',
    label: 'Transaction type',
    className: 'w-auto',
    hideLabel: true,
    options: [
      { value: '', label: 'All' },
      { value: 'credit', label: 'Credit' },
      { value: 'debit', label: 'Debit' }
    ]
  }
];
