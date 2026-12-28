/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';
import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

import { overdraftDate, overdraftMoney } from '@/features/agency-overdraft/utils';

type Row = import('../api/types').OverdraftRequest;
export function overdraftRequestColumns({
  canWrite,
  onReview,
  isFetching
}: {
  canWrite: boolean;
  isFetching: boolean;
  onReview: (row: Row) => void;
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
      className: 'max-w-48 py-2 text-xs',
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
      header: 'Status',
      className: 'py-2',
      cell: (row) => {
        return (
          <>
            <Badge
              variant='outline'
              className={cn(
                'text-[10px]',
                row.status === 'APPROVED'
                  ? 'border-primary/20 bg-primary/10 text-primary'
                  : row.status === 'REJECTED'
                    ? 'border-destructive/20 bg-destructive/10 text-destructive'
                    : 'bg-muted/50'
              )}
            >
              {row.status}
            </Badge>
          </>
        );
      }
    },
    {
      id: '3',
      header: 'Requested amount',
      className: 'py-2 text-xs font-semibold tabular-nums',
      align: 'right',
      cell: (row) => {
        return <>{row.requested_amount == null ? '-' : overdraftMoney(row.requested_amount)}</>;
      }
    },
    {
      id: '4',
      header: 'Type',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{row.type || '-'}</>;
      }
    },
    {
      id: '5',
      header: 'Expiry',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{overdraftDate(row.expiry_date)}</>;
      }
    },
    {
      id: '6',
      header: 'Agent note',
      className: 'max-w-48 py-2 text-xs text-muted-foreground',
      cell: (row) => {
        return (
          <>
            <p title={row.agent_note} className='line-clamp-2 whitespace-normal'>
              {row.agent_note || '-'}
            </p>
          </>
        );
      }
    },
    {
      id: '7',
      header: 'Admin note',
      className: 'max-w-48 py-2 text-xs text-muted-foreground',
      cell: (row) => {
        return (
          <>
            <p title={row.admin_note} className='line-clamp-2 whitespace-normal'>
              {row.admin_note || '-'}
            </p>
          </>
        );
      }
    },
    {
      id: '8',
      header: 'Requested at',
      className: 'py-2 text-xs',
      cell: (row) => {
        return <>{overdraftDate(row.created_at)}</>;
      }
    },
    {
      id: '9',
      header: 'Action',
      className: 'py-2',
      cell: (row) => {
        const finalized = row.status === 'APPROVED' || row.status === 'REJECTED';
        return (
          <>
            {canWrite && (
              <Button
                size='xs'
                variant='outline'
                className='gap-1 bg-primary/5 text-primary hover:bg-primary/10'
                disabled={finalized || isFetching}
                title={
                  finalized ? 'Request already ' + row.status.toLowerCase() : 'Evaluate request'
                }
                onClick={() => onReview(row)}
              >
                <Icons.edit className='size-3' />
                Review
              </Button>
            )}
          </>
        );
      }
    }
  ];
}
