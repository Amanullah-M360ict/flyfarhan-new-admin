'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryStates, parseAsInteger, parseAsString } from 'nuqs';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { overdraftDate, overdraftMoney } from '@/features/agency-overdraft/utils';
import { requestQueries } from '../api/queries';
import type { OverdraftRequest } from '../api/types';
import { ReviewRequest } from './review-request';
const sizes = [20, 30, 40, 50, 100];
export function RequestsPage() {
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Overdraft Requests'
  );
  const allowed = permission?.read === 1;
  const [selected, setSelected] = useState<OverdraftRequest | null>(null);
  const [filters, setFilters] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      limit: parseAsInteger.withDefault(20),
      q: parseAsString.withDefault(''),
      status: parseAsString.withDefault('')
    },
    { shallow: true, history: 'replace' }
  );
  const page = Math.max(1, filters.page),
    limit = sizes.includes(filters.limit) ? filters.limit : 20;
  const statuses = [
    { value: '', label: 'All statuses' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' }
  ];
  const status = statuses.some((option) => option.value === filters.status) ? filters.status : '';
  const search = filters.q.trim().toLowerCase();
  const hasFilters = !!(search || status);
  const listQuery = useQuery({
    ...requestQueries.list({ page, limit }),
    enabled: allowed && !hasFilters
  });
  const recordsQuery = useQuery({ ...requestQueries.records(), enabled: allowed && hasFilters });
  const query = hasFilters ? recordsQuery : listQuery;
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  if (!allowed) return <PageContainer access={false}>{null}</PageContainer>;
  const matches = (query.data?.data ?? []).filter(
    (row) =>
      !hasFilters ||
      ((!search || row.agency_name?.toLowerCase().includes(search)) &&
        (!status || row.status === status))
  );
  const rows = hasFilters ? matches.slice((page - 1) * limit, page * limit) : matches;
  const total = hasFilters ? matches.length : Number(query.data?.total ?? rows.length);
  const canWrite = permission?.write === 1;
  return (
    <PageContainer
      pageTitle='Overdraft requests'
      pageHeaderAction={
        <Button
          size='xs'
          variant='outline'
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Refresh
        </Button>
      }
    >
      <section className='overflow-hidden rounded-lg border bg-card'>
        <div className='flex items-center justify-between gap-2 border-b bg-primary/5 px-3 py-2 text-xs'>
          <span className='font-medium'>Agency requests</span>
          <span className='text-muted-foreground'>{total.toLocaleString()} records</span>
        </div>
        <div className='flex flex-wrap items-center gap-2 border-b px-3 py-2'>
          <form
            className='flex min-w-0 flex-1 items-center gap-1.5 sm:flex-none'
            onSubmit={(event) => {
              event.preventDefault();
              const q = String(new FormData(event.currentTarget).get('q') || '').trim();
              void setFilters({ q, page: 1 });
            }}
          >
            <Input
              key={filters.q}
              name='q'
              type='search'
              aria-label='Search agency name'
              defaultValue={filters.q}
              placeholder='Search agency name...'
              className='h-7 min-w-0 text-xs sm:w-56'
            />
            <Button type='submit' size='xs' variant='outline'>
              Search
            </Button>
          </form>
          <Select
            items={statuses}
            value={status}
            onValueChange={(value) => void setFilters({ status: value ?? '', page: 1 })}
          >
            <SelectTrigger size='sm' aria-label='Request status' className='min-w-32 text-xs'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasFilters && (
            <Button
              size='xs'
              variant='ghost'
              onClick={() => void setFilters({ q: '', status: '', page: 1 })}
            >
              Clear filters
            </Button>
          )}
        </div>
        {query.isError ? (
          <div className='space-y-2 p-3'>
            <p className='text-sm text-destructive'>{query.error.message}</p>
            <Button size='xs' variant='outline' onClick={() => void query.refetch()}>
              Retry
            </Button>
          </div>
        ) : query.isPending ? (
          <p className='p-6 text-center text-sm text-muted-foreground'>Loading requests...</p>
        ) : (
          <div aria-busy={query.isFetching}>
            <Table>
              <TableHeader className='bg-muted/60'>
                <TableRow>
                  {[
                    'ID',
                    'Agency',
                    'Status',
                    'Requested amount',
                    'Type',
                    'Expiry',
                    'Agent note',
                    'Admin note',
                    'Requested at',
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
                  const finalized = row.status === 'APPROVED' || row.status === 'REJECTED';
                  return (
                    <TableRow key={row.id} className='even:bg-muted/20 hover:bg-primary/5'>
                      <TableCell className='py-2 text-xs text-muted-foreground'>
                        #{row.id}
                      </TableCell>
                      <TableCell className='max-w-48 py-2 text-xs'>
                        <Link
                          href={'/dashboard/agency/' + row.agency_id}
                          className='font-medium text-primary hover:underline'
                        >
                          {row.agency_name || 'Agency #' + row.agency_id}
                        </Link>
                      </TableCell>
                      <TableCell className='py-2'>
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
                      </TableCell>
                      <TableCell className='py-2 text-xs font-semibold tabular-nums'>
                        {row.requested_amount == null ? '-' : overdraftMoney(row.requested_amount)}
                      </TableCell>
                      <TableCell className='py-2 text-xs'>{row.type || '-'}</TableCell>
                      <TableCell className='py-2 text-xs'>
                        {overdraftDate(row.expiry_date)}
                      </TableCell>
                      <TableCell className='max-w-48 py-2 text-xs text-muted-foreground'>
                        <p title={row.agent_note} className='line-clamp-2 whitespace-normal'>
                          {row.agent_note || '-'}
                        </p>
                      </TableCell>
                      <TableCell className='max-w-48 py-2 text-xs text-muted-foreground'>
                        <p title={row.admin_note} className='line-clamp-2 whitespace-normal'>
                          {row.admin_note || '-'}
                        </p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {overdraftDate(row.created_at)}
                      </TableCell>
                      <TableCell className='py-2'>
                        {canWrite && (
                          <Button
                            size='xs'
                            variant='outline'
                            className='gap-1 bg-primary/5 text-primary hover:bg-primary/10'
                            disabled={finalized || query.isFetching}
                            title={
                              finalized
                                ? 'Request already ' + row.status.toLowerCase()
                                : 'Evaluate request'
                            }
                            onClick={() => setSelected(row)}
                          >
                            <Icons.edit className='size-3' />
                            Review
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {!rows.length && (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      className='h-20 text-center text-xs text-muted-foreground'
                    >
                      No overdraft requests found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
        <div className='flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-3 py-2 text-xs'>
          <span role='status' className='text-muted-foreground'>
            {query.isFetching ? 'Updating...' : total + ' requests'}
          </span>
          <div className='flex items-center gap-2'>
            <span className='text-muted-foreground'>Rows</span>
            <Select
              items={sizes.map((size) => ({ value: String(size), label: String(size) }))}
              value={String(limit)}
              onValueChange={(value) => void setFilters({ limit: Number(value) || 20, page: 1 })}
            >
              <SelectTrigger size='sm' aria-label='Rows per page' className='h-6 min-w-14 text-xs'>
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
              disabled={page <= 1 || query.isFetching}
              onClick={() => void setFilters({ page: page - 1 })}
            >
              Previous
            </Button>
            <span>Page {page}</span>
            <Button
              size='xs'
              variant='outline'
              disabled={page * limit >= total || query.isFetching}
              onClick={() => void setFilters({ page: page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      </section>
      {selected && canWrite && (
        <ReviewRequest
          key={selected.id}
          data={selected}
          email={profile?.email || ''}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
