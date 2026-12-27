'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { requestApi, requestKey } from '../api/service';
import type { TRefundReissue } from '../api/types';
import { airlineStatusLabel, airlineStatusLabels } from '../external-status';

export function RequestList() {
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Refund Reissue Void'
  );
  const params = useSearchParams();
  const router = useRouter();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const limit = 20;
  const [search, setSearch] = useState(params.get('q') || '');

  function filter(key: string, value: string) {
    const q = new URLSearchParams(params);
    if (value) q.set(key, value);
    else q.delete(key);
    q.delete('page');
    router.replace('?' + q.toString(), { scroll: false });
  }
  const query = useQuery({
    queryKey: [...requestKey, params.toString()],
    enabled: permission?.read === 1,
    queryFn: ({ signal }) => {
      const q = new URLSearchParams({ skip: String((page - 1) * limit), limit: String(limit) });
      for (const [from, to] of [
        ['q', 'filter'],
        ['type', 'request_type'],
        ['status', 'status'],
        ['flightAPIID', 'id']
      ])
        if (params.get(from)) q.set(to, params.get(from)!);
      const airline = params.get('airlineStatus');
      if (airline === 'missing' || airline === 'recorded')
        q.set('external_status_missing', String(airline === 'missing'));
      else
        airline
          ?.split('.')
          .filter((s) => s in airlineStatusLabels)
          .forEach((s) => q.append('external_status', s));
      return requestApi<TRefundReissue[]>('?' + q, { signal });
    }
  });
  if (profileQuery.isPending) return <p>Loading permissions...</p>;
  if (profileQuery.isError)
    return <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>;
  if (permission?.read !== 1)
    return <p className='text-destructive'>You do not have permission to view these requests.</p>;
  const rows = query.data?.data ?? [];
  const total = Number(query.data?.total ?? 0);
  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-2'>
        {['', 'REFUND', 'REISSUE', 'VOID'].map((type) => (
          <Button
            key={type}
            size='sm'
            variant={(params.get('type') || '') === type ? 'default' : 'outline'}
            onClick={() => filter('type', type)}
          >
            {type || 'All requests'}
          </Button>
        ))}
        <Button
          className='ml-auto'
          size='sm'
          variant='outline'
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Refresh
        </Button>
      </div>
      <div className='flex flex-wrap gap-2'>
        <form
          className='flex gap-2'
          onSubmit={(e) => {
            e.preventDefault();
            filter('q', search.trim());
          }}
        >
          <Input
            aria-label='Search PNR or agency'
            placeholder='Search PNR or agency...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type='submit' variant='outline'>
            Search
          </Button>
        </form>
        <select
          aria-label='Portal status'
          className='h-8 rounded-md border bg-background px-2 text-sm'
          value={params.get('status') || ''}
          onChange={(e) => filter('status', e.target.value)}
        >
          <option value=''>All portal statuses</option>
          {['INITIATED', 'PROCESSING', 'COMPLETED', 'REJECTED'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label='Airline status'
          className='h-8 max-w-full rounded-md border bg-background px-2 text-sm'
          value={params.get('airlineStatus') || ''}
          onChange={(e) => filter('airlineStatus', e.target.value)}
        >
          <option value=''>All airline statuses</option>
          {Object.entries(airlineStatusLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
          <option value='missing'>Not recorded</option>
          <option value='recorded'>Any recorded status</option>
        </select>
        <Button
          variant='ghost'
          onClick={() => {
            setSearch('');
            router.replace('/dashboard/refund-reissue-void', { scroll: false });
          }}
        >
          Reset
        </Button>
      </div>
      {query.isError ? (
        <div className='text-destructive'>
          {query.error.message}{' '}
          <Button variant='outline' onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      ) : query.isPending ? (
        <p>Loading requests...</p>
      ) : (
        <div className='overflow-hidden rounded-xl border'>
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  'Request / Booking',
                  'Type / PNR',
                  'Agency',
                  'Airline / Sector',
                  'PAX',
                  'Service charge',
                  'Refund / Buy',
                  'Created',
                  'Portal status',
                  'Airline status',
                  ''
                ].map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <div>#{r.id}</div>
                    {r.flight_booking_id ? (
                      <Link
                        className='text-primary underline'
                        href={'/dashboard/flight-booking/' + r.flight_booking_id}
                      >
                        Booking #{r.flight_booking_id}
                      </Link>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    {r.request_type}
                    <div className='text-muted-foreground'>{r.booking?.pnr || '-'}</div>
                  </TableCell>
                  <TableCell>
                    {r.booked_by}
                    <div className='text-muted-foreground'>{r.contact_phone}</div>
                  </TableCell>
                  <TableCell>
                    {r.booking?.plating_carrier}
                    <div>{r.booking?.route}</div>
                  </TableCell>
                  <TableCell>{r.travelers?.length ?? 0}</TableCell>
                  <TableCell>{r.charges?.service_charge ?? '-'}</TableCell>
                  <TableCell>
                    {r.status === 'PROCESSING' && r.charges
                      ? r.charges.original_amount - r.charges.payable
                      : (r.booking_invoice?.amount_refunded ?? '-')}
                    <div className='text-muted-foreground'>
                      Buy {r.reissue_invoice?.total_amount ?? '-'}
                    </div>
                  </TableCell>
                  <TableCell>{r.started_at?.slice(0, 16)}</TableCell>
                  <TableCell>
                    <Badge variant='outline'>{r.status}</Badge>
                  </TableCell>
                  <TableCell>{airlineStatusLabel(r.external_status)}</TableCell>
                  <TableCell>
                    <Link
                      className='inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium hover:bg-accent'
                      href={'/dashboard/refund-reissue-void/' + r.id}
                    >
                      View details
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
              {!rows.length && (
                <TableRow>
                  <TableCell colSpan={11} className='h-24 text-center'>
                    No requests found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
      <div className='flex items-center justify-between text-sm'>
        <span>{total} requests</span>
        <div className='flex items-center gap-3'>
          <Button
            variant='outline'
            disabled={page === 1 || query.isFetching}
            onClick={() => {
              const q = new URLSearchParams(params);
              q.set('page', String(page - 1));
              router.replace('?' + q, { scroll: false });
            }}
          >
            Previous
          </Button>
          <span>Page {page}</span>
          <Button
            variant='outline'
            disabled={page * limit >= total || query.isFetching}
            onClick={() => {
              const q = new URLSearchParams(params);
              q.set('page', String(page + 1));
              router.replace('?' + q, { scroll: false });
            }}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
