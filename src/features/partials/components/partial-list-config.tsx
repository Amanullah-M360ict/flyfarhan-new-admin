import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import type { ApiListState } from '@/components/data-table/use-api-list-state';
import { DataTableDateFilter } from '@/components/data-table/api-table-filters';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
import type { PartialFilters } from '../api/types';
import { activePartialPreset, partialDatePatch, partialPresetPatch } from '../api/list-params';
const options = [
  ['all', 'All'],
  ['today', 'Today'],
  ['tomorrow', 'Tomorrow'],
  ['paid', 'Paid'],
  ['unpaid', 'Unpaid']
];
export const partialFilters = (
  state: ApiListState<PartialFilters>,
  today: string
): ApiListFilter<PartialFilters>[] => [
  {
    key: 'status',
    type: 'custom',
    label: 'Payment status',
    hideLabel: true,
    className: 'w-auto',
    render: () => (
      <ToggleGroup
        aria-label='Partial payment filter'
        variant='outline'
        size='sm'
        spacing={1}
        value={[activePartialPreset(state.filters, today)]}
        onValueChange={(values) => {
          if (values[0]) state.setFilters(partialPresetPatch(values[0], today));
        }}
        className='flex-wrap'
      >
        {options.map(([value, label]) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className='h-7 rounded-md px-2 text-xs font-normal aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground'
          >
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    )
  },
  {
    key: 'last_date_from',
    type: 'custom',
    label: 'Settlement date range',
    className: 'w-full sm:w-72',
    render: () => (
      <div className='grid grid-cols-2 gap-2'>
        <DataTableDateFilter
          label='From date'
          value={state.filters.last_date_from}
          max={state.filters.last_date_to || undefined}
          onChange={(from) => state.setFilters(partialDatePatch(from, state.filters.last_date_to))}
        />
        <DataTableDateFilter
          label='To date'
          value={state.filters.last_date_to}
          min={state.filters.last_date_from || undefined}
          onChange={(to) => state.setFilters(partialDatePatch(state.filters.last_date_from, to))}
        />
      </div>
    )
  },
  {
    key: 'q',
    type: 'custom',
    label: 'Agency',
    className: 'w-full sm:w-56',
    render: (props) => <PaginatedAgencySelect {...props} />
  }
];
