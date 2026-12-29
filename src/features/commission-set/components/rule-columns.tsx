import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { Button } from '@/components/ui/button';
import type { Rule, RuleKind } from '../api/types';
import { text, date, rowId } from '../utils';
import { Status } from './list-columns';
const column = (key: string, header: string): ApiDataColumn<Rule> => ({
  id: key,
  header,
  wrap: true,
  minWidth: 80,
  cell: (row) => text(row[key])
});
export function ruleColumns(
  kind: RuleKind,
  canWrite: boolean,
  onEdit: (row: Rule) => void,
  onDelete: (row: Rule) => void
): ApiDataColumn<Rule>[] {
  const rateColumns = ['domestic', 'from_dac', 'to_dac', 'soto'].map((key) =>
    column('com_' + key, key.replaceAll('_', ' ').toUpperCase())
  );
  let columns: ApiDataColumn<Rule>[] = [];
  if (kind === 'airlines')
    columns = [
      column('airline', 'Code'),
      column('airline_name', 'Airline'),
      ...rateColumns,
      column('com_type', 'Type'),
      column('com_mode', 'Mode'),
      { id: 'updated', header: 'Updated', cell: (row) => date(String(row.last_updated_at ?? '')) }
    ];
  if (kind === 'routes')
    columns = [
      column('departure', 'Departure'),
      column('arrival', 'Arrival'),
      column('airline', 'Airline'),
      column('commission', 'Commission'),
      column('com_type', 'Type'),
      column('com_mode', 'Mode'),
      column('one_way', 'One way'),
      column('round_trip', 'Round trip')
    ];
  if (kind === 'blocks')
    columns = [
      column('airline_code', 'Code'),
      column('airline_name', 'Airline'),
      column('issue_block', 'Issue blocked'),
      column('booking_block', 'Booking blocked')
    ];
  if (kind === 'preferences')
    columns = [
      column('airlines_code', 'Code'),
      column('airline_name', 'Airline'),
      column('preference_type', 'Preference'),
      ...['domestic', 'from_dac', 'to_dac', 'soto'].map((key) =>
        column(key, key.replaceAll('_', ' ').toUpperCase())
      )
    ];
  if (kind === 'tax')
    columns = [
      column('airline_codes', 'Airlines'),
      column('tax_codes', 'Tax codes'),
      column('route_types', 'Routes'),
      {
        id: 'markup',
        header: 'Markup',
        cell: (row) => text(row.markup) + (row.markup_type === 'PER' ? '%' : ' flat')
      },
      {
        id: 'commission',
        header: 'Commission',
        cell: (row) => text(row.commission) + (row.commission_type === 'PER' ? '%' : ' flat')
      },
      { id: 'updated', header: 'Updated', cell: (row) => date(String(row.updated_at ?? '')) }
    ];
  return [
    { id: 'id', header: 'ID', cell: (row) => rowId(row) },
    ...columns,
    { id: 'status', header: 'Status', cell: (row) => <Status value={row.status === true} /> },
    ...(canWrite
      ? [
          {
            id: 'actions',
            header: 'Actions',
            cell: (row: Rule) => (
              <div className='flex gap-1'>
                <Button size='xs' variant='outline' onClick={() => onEdit(row)}>
                  Edit
                </Button>
                <Button
                  size='xs'
                  variant='outline'
                  className='border-destructive/20 bg-destructive/5 text-destructive'
                  onClick={() => onDelete(row)}
                >
                  Delete
                </Button>
              </div>
            )
          }
        ]
      : [])
  ];
}
