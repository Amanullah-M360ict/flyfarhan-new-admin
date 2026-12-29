import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
import { AccountSelect } from '@/features/accounts/components/account-select';
import { depositStatuses, type DepositFilters } from '../api/types';
export const depositDefaults: DepositFilters = {
  q: '',
  status: '',
  agency_id: '',
  start_date: '',
  end_date: '',
  deposited_to_acc_ref: ''
};
export const depositFilters = (values: DepositFilters): ApiListFilter<DepositFilters>[] => [
  {
    key: 'q',
    type: 'tabs',
    label: 'Deposit type',
    className: 'w-auto',
    options: [
      { value: '', label: 'All types' },
      { value: 'BANK', label: 'Bank' },
      { value: 'CASH', label: 'Cash' },
      { value: 'MFS', label: 'Mobile banking' }
    ]
  },
  {
    key: 'status',
    type: 'tabs',
    label: 'Status',
    className: 'w-auto',
    options: [{ value: '', label: 'All statuses' }, ...depositStatuses]
  },
  { key: 'start_date', type: 'date', label: 'Start date', max: values.end_date || undefined },
  { key: 'end_date', type: 'date', label: 'End date', min: values.start_date || undefined },
  {
    key: 'agency_id',
    type: 'custom',
    label: 'Agency',
    className: 'w-full sm:w-56',
    render: (props) => <PaginatedAgencySelect {...props} />
  },
  {
    key: 'deposited_to_acc_ref',
    type: 'custom',
    label: 'Deposited to account',
    className: 'w-full sm:w-64',
    render: (props) => <AccountSelect {...props} />
  }
];
