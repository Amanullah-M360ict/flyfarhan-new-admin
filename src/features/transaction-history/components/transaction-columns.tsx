import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Transaction } from '../api/types';
import { transactionAmount, transactionDate } from '../utils';
export const transactionColumns: ApiDataColumn<Transaction>[] = [
  { accessorKey: 'id', header: 'Transaction ID', width: 100 },
  { accessorKey: 'ref', header: 'Reference', minWidth: 120 },
  {
    accessorKey: 'agency_name',
    header: 'Agency',
    minWidth: 150,
    wrap: true,
    className: 'max-w-56 font-medium'
  },
  { id: 'date', header: 'Date / time', minWidth: 155, cell: (row) => transactionDate(row.date) },
  { accessorKey: 'details', header: 'Details', minWidth: 220, wrap: true, className: 'max-w-96' },
  { id: 'deposited', header: 'Deposited by', cell: (row) => row.deposited_by || '-' },
  { id: 'credited', header: 'Credited by', cell: (row) => row.credited_by || '-' },
  {
    id: 'type',
    header: 'Type',
    cell: (row) => (
      <Badge
        variant='outline'
        className={cn(
          'capitalize',
          row.type === 'credit'
            ? 'border-success/20 bg-success/10 text-success-foreground'
            : row.type === 'debit'
              ? 'border-destructive/20 bg-destructive/10 text-destructive'
              : ''
        )}
      >
        {row.type || '-'}
      </Badge>
    )
  },
  {
    id: 'amount',
    header: 'Amount',
    align: 'right',
    cell: (row) => (
      <span
        className={cn(
          'font-medium tabular-nums',
          row.type === 'credit'
            ? 'text-success-foreground'
            : row.type === 'debit'
              ? 'text-destructive'
              : ''
        )}
      >
        {transactionAmount(row.amount)}
      </span>
    )
  }
];
