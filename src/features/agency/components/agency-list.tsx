/* oxlint-disable shadcn/no-raw-colors -- Distinct agency action colors requested for Details, Money and Login. */
'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { hostedImage } from '@/features/flight-booking/utils';
import { useAgencyAccess } from '../hooks/use-agency-access';
import { agencyKey, agencyRequest, downloadAgencies } from '../api/service';
import type { IAgency } from '../api/types';
import { AgencyForm } from './agency-form';
import { AgencyMoney } from './agency-money';
import { AgencyDocument, AgencyToggle } from './agency-actions';
import AgencyLogin from './agency-login';
const statuses = [
  ['', 'All'],
  ['1', 'Active'],
  ['0', 'Inactive'],
  ['true', 'Requested'],
  ['false', 'Approved']
];
export function AgencyList() {
  const { profileQuery, canRead, canWrite, canList } = useAgencyAccess();
  const router = useRouter();
  const params = useSearchParams();
  const page = Math.max(1, Math.floor(Number(params.get('page')) || 1));
  const limit = [20, 30, 40, 50, 100, 200].includes(Number(params.get('limit')))
    ? Number(params.get('limit'))
    : 20;
  const name = (params.get('q') || '').trim();
  const [search, setSearch] = useState(name);
  const [create, setCreate] = useState(false);
  const [money, setMoney] = useState<IAgency | null>(null);
  const [downloading, setDownloading] = useState('');
  const backendParams = new URLSearchParams({
    skip: String((page - 1) * limit),
    limit: String(limit)
  });
  if (name) backendParams.set('name', name);
  if (canList) {
    const status = params.get('status');
    if (status)
      backendParams.set(
        status === '0' || status === '1' ? 'status' : 'is_registration_request',
        status
      );
    if (params.get('type')) backendParams.set('order_by', params.get('type')!);
    if (params.get('reputation')) backendParams.set('order_type', params.get('reputation')!);
  }
  const canQuery = canRead && (canList || name.length >= 5);
  const query = useQuery({
    queryKey: [...agencyKey, 'list', backendParams.toString()],
    enabled: canQuery,
    staleTime: 30000,
    queryFn: ({ signal }) => agencyRequest<IAgency[]>('?' + backendParams, { signal })
  });
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    router.replace('?' + next, { scroll: false });
  }
  async function download(type: 'pdf' | 'csv') {
    if (downloading) return;
    setDownloading(type);
    try {
      await downloadAgencies(backendParams, type);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Download failed');
    } finally {
      setDownloading('');
    }
  }
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry loading permissions</Button>
      </PageContainer>
    );
  if (!canRead) return <PageContainer access={false}>{null}</PageContainer>;
  const rows = query.data?.data ?? [];
  const total = Number(query.data?.total ?? 0);
  return (
    <PageContainer
      pageTitle='Agencies'
      pageDescription='Manage agencies, registration requests and balances.'
      pageHeaderAction={
        <>
          {canWrite && canList && <Button onClick={() => setCreate(true)}>Create agency</Button>}
          {canList && (
            <>
              <LoadingButton
                variant='outline'
                loading={downloading === 'pdf'}
                disabled={!!downloading}
                onClick={() => void download('pdf')}
              >
                Download PDF
              </LoadingButton>
              <LoadingButton
                variant='outline'
                loading={downloading === 'csv'}
                disabled={!!downloading}
                onClick={() => void download('csv')}
              >
                Download CSV
              </LoadingButton>
            </>
          )}
        </>
      }
    >
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <form
            className='flex w-full gap-2 sm:w-auto'
            onSubmit={(e) => {
              e.preventDefault();
              const next = search.trim();
              if (next && next.length < 5) {
                toast.error('Enter at least 5 characters to search');
                return;
              }
              filter('q', next);
            }}
          >
            <Input
              aria-label='Search agencies'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Agency name or email...'
            />
            <Button type='submit' variant='outline'>
              Search
            </Button>
          </form>
          {canList && (
            <>
              {statuses.map(([value, label]) => (
                <Button
                  size='sm'
                  key={value}
                  variant={(params.get('status') || '') === value ? 'default' : 'outline'}
                  onClick={() => filter('status', value)}
                >
                  {label}
                </Button>
              ))}
              <select
                aria-label='Sort by'
                className='h-8 rounded-md border bg-background px-2 text-sm'
                value={params.get('type') || ''}
                onChange={(e) => filter('type', e.target.value)}
              >
                <option value=''>Sort by</option>
                {[
                  ['id', 'ID'],
                  ['created_at', 'Created date'],
                  ['name', 'Name'],
                  ['balance', 'Balance']
                ].map(([v, l]) => (
                  <option value={v} key={v}>
                    {l}
                  </option>
                ))}
              </select>
              <select
                aria-label='Sort order'
                className='h-8 rounded-md border bg-background px-2 text-sm'
                value={params.get('reputation') || ''}
                onChange={(e) => filter('reputation', e.target.value)}
              >
                <option value=''>Default order</option>
                <option value='asc'>Ascending</option>
                <option value='desc'>Descending</option>
              </select>
            </>
          )}
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              setSearch('');
              router.replace('/dashboard/agency', { scroll: false });
            }}
          >
            Reset
          </Button>
          <Button
            variant='outline'
            size='sm'
            disabled={!canQuery || query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
        </div>
        {!canQuery ? (
          <p className='rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground'>
            Enter at least 5 characters of an agency name or email to search.
          </p>
        ) : query.isPending ? (
          <p>Loading agencies...</p>
        ) : query.isError ? (
          <div className='space-y-2'>
            <p className='text-destructive'>{query.error.message}</p>
            <Button onClick={() => void query.refetch()}>Retry</Button>
          </div>
        ) : (
          <div className='overflow-hidden rounded-xl border'>
            <Table>
              <TableHeader>
                <TableRow>
                  {[
                    'ID',
                    'Agency',
                    'Contact',
                    'Commission set',
                    'Status',
                    'Trade license',
                    'Address',
                    'Created',
                    'Balance',
                    'Last login',
                    'Actions'
                  ].map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.id}</TableCell>
                    <TableCell>
                      <Link
                        href={'/dashboard/agency/' + a.id}
                        className='flex items-center gap-2 font-medium text-primary'
                      >
                        <Avatar className='size-7'>
                          <AvatarImage src={hostedImage(a.agency_logo)} />
                          <AvatarFallback>{a.agency_name?.slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <span>
                          {a.agency_name}
                          {a.is_registration_request && (
                            <Badge variant='outline' className='ml-2'>
                              Requested
                            </Badge>
                          )}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <a href={'mailto:' + a.email} className='block hover:underline'>
                        {a.email}
                      </a>
                      <div className='flex gap-2 text-xs text-muted-foreground'>
                        <a href={'tel:' + a.phone}>{a.phone}</a>
                        {a.phone && (
                          <a
                            href={'https://wa.me/' + a.phone.replace(/\D/g, '')}
                            target='_blank'
                            rel='noreferrer'
                            className='text-primary hover:underline'
                          >
                            WhatsApp
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{a.commission_set_name || '-'}</TableCell>
                    <TableCell>
                      <AgencyToggle
                        id={a.id}
                        value={!!a.status}
                        disabled={!canWrite || a.is_registration_request}
                      />
                    </TableCell>
                    <TableCell>
                      <AgencyDocument path={a.trade_license} label='Trade license' />
                    </TableCell>
                    <TableCell className='max-w-48 whitespace-normal'>{a.address || '-'}</TableCell>
                    <TableCell>{a.created_at?.slice(0, 10) || '-'}</TableCell>
                    <TableCell className='tabular-nums'>
                      {Number(a.balance || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      {a.login_history?.[0]?.login_time?.replace('T', ' ').slice(0, 16) || '-'}
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center gap-1'>
                        <Link
                          className='inline-flex h-6 items-center rounded-md bg-blue-50 px-1.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/50'
                          href={'/dashboard/agency/' + a.id}
                        >
                          Details
                        </Link>
                        {canWrite && (
                          <Button
                            size='xs'
                            className='h-6 bg-emerald-50 px-1.5 text-[11px] text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50'
                            onClick={() => setMoney(a)}
                          >
                            Money
                          </Button>
                        )}
                        <AgencyLogin
                          agencyId={a.id}
                          className='h-6 gap-1 bg-amber-50 px-1.5 text-[11px] text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50 [&_svg]:mr-0 [&_svg]:size-3'
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!rows.length && (
                  <TableRow>
                    <TableCell colSpan={11} className='h-24 text-center'>
                      No agencies found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
        {canQuery && (
          <div className='flex flex-wrap items-center justify-between gap-2 text-sm'>
            <span>{total} agencies</span>
            <div className='flex items-center gap-2'>
              <label htmlFor='agency-page-size' className='text-muted-foreground'>
                Rows
              </label>
              <select
                id='agency-page-size'
                className='h-8 rounded-md border bg-background px-2'
                value={limit}
                onChange={(e) => filter('limit', e.target.value)}
              >
                {[20, 30, 40, 50, 100, 200].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <Button
                size='sm'
                variant='outline'
                disabled={page <= 1 || query.isFetching}
                onClick={() => filter('page', String(page - 1))}
              >
                Previous
              </Button>
              <span>Page {page}</span>
              <Button
                size='sm'
                variant='outline'
                disabled={page * limit >= total || query.isFetching}
                onClick={() => filter('page', String(page + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
      {create && canWrite && <AgencyForm mode='create' onClose={() => setCreate(false)} />}{' '}
      {money && canWrite && (
        <AgencyMoney agencyId={money.id} balance={money.balance} onClose={() => setMoney(null)} />
      )}
    </PageContainer>
  );
}
