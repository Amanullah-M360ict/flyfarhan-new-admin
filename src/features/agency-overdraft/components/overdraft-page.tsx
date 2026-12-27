'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryStates, parseAsInteger, parseAsString } from 'nuqs';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { overdraftQueries } from '../api/queries';
import type { Overdraft } from '../api/types';
import { overdraftDate, overdraftMoney } from '../utils';
import { OverdraftFilters } from './overdraft-filters';
import { OverdraftForm } from './overdraft-form';
const sizes = [20, 30, 40, 50, 100];
export function OverdraftPage() {
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Agency Overdrafts'
  );
  const canRead = permission?.read === 1,
    canWrite = permission?.write === 1;
  const [selected, setSelected] = useState<Overdraft | 'create' | null>(null);
  const [mountedAt] = useState(() => Date.now());
  const [filters, setFilters] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      limit: parseAsInteger.withDefault(20),
      agency_id: parseAsString.withDefault(''),
      status: parseAsString.withDefault(''),
      type: parseAsString.withDefault(''),
      from_date: parseAsString.withDefault(''),
      to_date: parseAsString.withDefault('')
    },
    { shallow: true, history: 'replace' }
  );
  const page = Math.max(1, filters.page),
    limit = sizes.includes(filters.limit) ? filters.limit : 20;
  const values = {
    agency_id: filters.agency_id,
    status: filters.status,
    type: filters.type,
    from_date: filters.from_date,
    to_date: filters.to_date
  };
  const validRange = !values.from_date || !values.to_date || values.from_date <= values.to_date;
  const query = useQuery({
    ...overdraftQueries.list({ ...values, page, limit }),
    enabled: canRead && validRange
  });
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry loading permissions</Button>
      </PageContainer>
    );
  if (!canRead) return <PageContainer access={false}>{null}</PageContainer>;
  const rows = query.data?.data ?? [],
    total = Number(query.data?.total ?? rows.length),
    now = Math.max(mountedAt, query.dataUpdatedAt);
  return (
    <PageContainer
      pageTitle='Agency overdrafts'
      pageHeaderAction={
        <>
          <Button
            size='xs'
            variant='outline'
            disabled={!validRange || query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
          {canWrite && (
            <Button size='xs' onClick={() => setSelected('create')}>
              <Icons.add className='size-3' />
              Add overdraft
            </Button>
          )}
        </>
      }
    >
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2'>
          <div>
            <p className='text-[11px] text-muted-foreground'>Total active overdraft amount</p>
            <p className='mt-0.5 text-lg font-semibold tabular-nums text-primary'>
              {overdraftMoney(query.data?.totalActiveOverdraftAmount)}
            </p>
          </div>
          <span className='text-xs text-muted-foreground'>{total.toLocaleString()} records</span>
        </div>
        <OverdraftFilters
          values={values}
          onChange={(key, value) => void setFilters({ [key]: value, page: 1 })}
          onClear={() =>
            void setFilters({
              agency_id: '',
              status: '',
              type: '',
              from_date: '',
              to_date: '',
              page: 1
            })
          }
        />
        <section className='overflow-hidden rounded-lg border bg-card'>
          {!validRange ? (
            <p className='p-4 text-sm text-destructive' role='alert'>
              The to date must be on or after the from date.
            </p>
          ) : query.isError ? (
            <div className='space-y-2 p-3'>
              <p className='text-sm text-destructive'>{query.error.message}</p>
              <Button size='xs' variant='outline' onClick={() => void query.refetch()}>
                Retry
              </Button>
            </div>
          ) : query.isPending ? (
            <p className='p-6 text-center text-sm text-muted-foreground'>Loading overdrafts...</p>
          ) : (
            <div aria-busy={query.isFetching}>
              <Table>
                <TableHeader className='bg-muted/60'>
                  <TableRow>
                    {[
                      'ID',
                      'Agency',
                      'Type',
                      'Status',
                      'Limit amount',
                      'Start date',
                      'Expiry date',
                      'Notes',
                      'Action'
                    ].map((label) => (
                      <TableHead key={label} className='h-8 text-xs'>
                        {label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => {
                    const expiry = row.expiry_date
                      ? new Date(row.expiry_date).getTime()
                      : Number.NaN;
                    const expired = Number.isFinite(expiry) && expiry < now;
                    return (
                      <TableRow key={row.id} className='even:bg-muted/20 hover:bg-primary/5'>
                        <TableCell className='py-2 text-xs text-muted-foreground'>
                          #{row.id}
                        </TableCell>
                        <TableCell className='max-w-56 py-2 text-xs'>
                          <Link
                            href={'/dashboard/agency/' + row.agency_id}
                            className='font-medium text-primary hover:underline'
                          >
                            {row.agency_name || 'Agency #' + row.agency_id}
                          </Link>
                        </TableCell>
                        <TableCell className='py-2'>
                          <Badge variant='outline' className='bg-muted/40 text-[10px]'>
                            {row.type}
                          </Badge>
                        </TableCell>
                        <TableCell className='py-2'>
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
                        </TableCell>
                        <TableCell className='py-2 text-xs font-semibold tabular-nums'>
                          {overdraftMoney(row.limit_amount)}
                        </TableCell>
                        <TableCell className='py-2 text-xs'>
                          {overdraftDate(row.start_date)}
                        </TableCell>
                        <TableCell
                          className={cn('py-2 text-xs', expired && 'font-medium text-destructive')}
                        >
                          {overdraftDate(row.expiry_date)}
                          {expired && <span className='ml-1 text-[10px]'>(Expired)</span>}
                        </TableCell>
                        <TableCell className='max-w-48 py-2 text-xs text-muted-foreground'>
                          <p className='line-clamp-2 whitespace-normal' title={row.notes}>
                            {row.notes || '-'}
                          </p>
                        </TableCell>
                        <TableCell className='py-2'>
                          {canWrite && (
                            <Button
                              size='xs'
                              variant='outline'
                              className='gap-1 bg-primary/5 text-primary hover:bg-primary/10'
                              onClick={() => setSelected(row)}
                            >
                              <Icons.edit className='size-3' />
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!rows.length && (
                    <TableRow>
                      <TableCell
                        colSpan={9}
                        className='h-20 text-center text-xs text-muted-foreground'
                      >
                        No overdrafts found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
          <div className='flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-3 py-2 text-xs'>
            <span className='text-muted-foreground' role='status'>
              {query.isFetching ? 'Updating...' : total + ' overdrafts'}
            </span>
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground'>Rows</span>
              <Select
                items={sizes.map((size) => ({ value: String(size), label: String(size) }))}
                value={String(limit)}
                onValueChange={(value) => void setFilters({ limit: Number(value) || 20, page: 1 })}
              >
                <SelectTrigger
                  size='sm'
                  aria-label='Rows per page'
                  className='h-6 min-w-14 text-xs'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sizes.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size='xs'
                variant='outline'
                disabled={page <= 1 || query.isFetching || !validRange}
                onClick={() => void setFilters({ page: page - 1 })}
              >
                Previous
              </Button>
              <span>Page {page}</span>
              <Button
                size='xs'
                variant='outline'
                disabled={page * limit >= total || query.isFetching || !validRange}
                onClick={() => void setFilters({ page: page + 1 })}
              >
                Next
              </Button>
            </div>
          </div>
        </section>
      </div>
      {selected && canWrite && (
        <OverdraftForm
          key={selected === 'create' ? 'create' : selected.id}
          data={selected === 'create' ? undefined : selected}
          email={profile?.email || ''}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
