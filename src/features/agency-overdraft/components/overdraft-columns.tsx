/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';
import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

import { overdraftDate, overdraftMoney } from '../utils';

type Row = import('../api/types').Overdraft;
export function overdraftColumns({
  canWrite,
  now,
  onEdit
}: {
  canWrite: boolean;
  now: number;
  onEdit: (row: Row) => void;
}): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: 'ID',
      className: 'py-2 text-xs text-muted-foreground',
      cell: (row) => {
        return <>#{row.id}</>;
      }
    },
    {
      id: '1',
      header: 'Agency',
      className: 'max-w-56 py-2 text-xs',
      cell: (row) => {
        return (
          <>
            <Link
              href={'/dashboard/agency/' + row.agency_id}
              className='font-medium text-primary hover:underline'
            >
              {row.agency_name || 'Agency #' + row.agency_id}
            </Link>
          </>
        );
      }
    },
    {
      id: '2',
      header: 'Type',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            <Badge variant='outline' className='bg-muted/40 text-[10px]'>
              {row.type}
            </Badge>
          </>
        );
      }
    },
    {
      id: '3',
      header: 'Status',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            <Badge
              variant='outline'
              className={cn(
                'text-[10px]',
                row.status === 'ACTIVE'
                  ? 'border-primary/20 bg-primary/10 text-primary'
                  : row.status === 'INACTIVE'
                    ? 'bg-muted/50 text-muted-foreground'
                    : 'border-destructive/20 bg-destructive/10 text-destructive'
              )}
            >
              {row.status}
            </Badge>
          </>
        );
      }
    },
    {
      id: '4',
      header: 'Limit amount',
      className: 'py-2 text-xs font-semibold tabular-nums',
      cell: (row) => {
        return <>{overdraftMoney(row.limit_amount)}</>;
      }
    },
    {
      id: '5',
      header: 'Start date',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{overdraftDate(row.start_date)}</>;
      }
    },
    {
      id: '6',
      header: 'Expiry date',
      cell: (row) => {
        const expiry = row.expiry_date ? new Date(row.expiry_date).getTime() : Number.NaN;
        const expired = Number.isFinite(expiry) && expiry < now;
        return (
          <>
            {overdraftDate(row.expiry_date)}
            {expired && <span className='ml-1 text-[10px]'>(Expired)</span>}
          </>
        );
      }
    },
    {
      id: '7',
      header: 'Notes',
      className: 'max-w-48 py-2 text-xs text-muted-foreground',
      cell: (row) => {
        return (
          <>
            <p className='line-clamp-2 whitespace-normal' title={row.notes}>
              {row.notes || '-'}
            </p>
          </>
        );
      }
    },
    {
      id: '8',
      header: 'Action',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            {canWrite && (
              <Button
                size='xs'
                variant='outline'
                className='gap-1 bg-primary/5 text-primary hover:bg-primary/10'
                onClick={() => onEdit(row)}
              >
                <Icons.edit className='size-3' />
                Edit
              </Button>
            )}
          </>
        );
      }
    }
  ];
}
