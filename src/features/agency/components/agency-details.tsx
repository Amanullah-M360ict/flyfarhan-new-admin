'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { hostedImage } from '@/features/flight-booking/utils';
import { agencyKey, agencyRequest } from '../api/service';
import type { IAgencyDetails } from '../api/types';
import { useAgencyAccess } from '../hooks/use-agency-access';
import { AgencyForm } from './agency-form';
import { AgencyMoney } from './agency-money';
import { AgencyDocument, AgencyConfirm, AgencyToggle } from './agency-actions';
import AgencyLogin from './agency-login';
import { AgencyUsers } from './agency-users';
const money = (value?: number | string) =>
  'BDT ' + Number(value ?? 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
function Info({
  title,
  values
}: {
  title: string;
  values: Record<string, string | number | undefined | null>;
}) {
  return (
    <section className='rounded-lg border bg-card p-3'>
      <h2 className='mb-2 text-xs font-semibold'>{title}</h2>
      <dl className='grid grid-cols-2 gap-x-4 gap-y-2'>
        {Object.entries(values).map(([label, value]) => (
          <div key={label} className='min-w-0'>
            <dt className='text-xs text-muted-foreground'>{label}</dt>
            <dd className='break-words text-xs'>{value == null || value === '' ? '-' : value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function AgencyDetails({ id }: { id: number }) {
  const { profileQuery, canRead, canWrite } = useAgencyAccess();
  const router = useRouter();
  const [form, setForm] = useState<'edit' | 'approve' | null>(null);
  const [showMoney, setShowMoney] = useState(false);
  const query = useQuery({
    queryKey: [...agencyKey, 'detail', id],
    enabled: canRead,
    queryFn: ({ signal }) => agencyRequest<IAgencyDetails>('/' + id, { signal })
  });
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry loading permissions</Button>
      </PageContainer>
    );
  if (!canRead) return <PageContainer access={false}>{null}</PageContainer>;
  if (query.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  const data = query.data?.data;
  if (query.isError || !data)
    return (
      <PageContainer pageTitle='Agency details'>
        <p className='mb-3 text-destructive'>{query.error?.message || 'Agency not found'}</p>
        <Button onClick={() => void query.refetch()}>Retry</Button>
        <Link className='ml-3 text-primary underline' href='/dashboard/agency'>
          Back to agencies
        </Link>
      </PageContainer>
    );
  const deposit = data.statistics?.deposit_summary;
  const bookings = data.statistics?.booking_summary;
  const fund = data.usable_fund;
  return (
    <PageContainer>
      <div className='mx-auto w-full max-w-[1100px] space-y-3'>
        <div className='flex items-center justify-between gap-2'>
          <Link
            className='text-xs text-muted-foreground hover:text-foreground'
            href='/dashboard/agency'
          >
            Back to agencies
          </Link>
          <Button
            size='xs'
            variant='ghost'
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
        </div>
        <section className='overflow-hidden rounded-xl border bg-card'>
          <div className='flex flex-wrap items-start gap-3 bg-primary/5 px-4 py-3'>
            <Avatar className='size-16 border-2 border-background shadow-sm'>
              <AvatarImage src={hostedImage(data.agency_logo)} />
              <AvatarFallback className='text-lg'>{data.agency_name?.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center gap-2'>
                <h1 className='text-lg font-semibold leading-tight'>{data.agency_name}</h1>
                <Badge variant='outline' className='text-[10px]'>
                  {data.is_registration_request ? 'Requested' : data.status ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className='mt-1 text-xs text-muted-foreground'>
                Agency #{id}
                {data.city || data.country
                  ? ' | ' + [data.city, data.country].filter(Boolean).join(', ')
                  : ''}
              </p>
              <div className='mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs'>
                <a
                  className='text-muted-foreground hover:text-primary'
                  href={'mailto:' + data.email}
                >
                  {data.email}
                </a>
                <a className='text-muted-foreground hover:text-primary' href={'tel:' + data.phone}>
                  {data.phone}
                </a>
                {data.phone && (
                  <a
                    className='text-primary hover:underline'
                    target='_blank'
                    rel='noreferrer'
                    href={'https://wa.me/' + data.phone.replace(/\D/g, '')}
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
            <div className='flex flex-wrap items-center gap-1.5'>
              {canWrite && (
                <>
                  {data.is_registration_request ? (
                    <>
                      <Button size='xs' onClick={() => setForm('approve')}>
                        Approve
                      </Button>
                      <AgencyConfirm
                        label='Delete request'
                        title='Delete agency registration'
                        description={
                          'Permanently delete the registration for ' + data.agency_name + '?'
                        }
                        path={'/' + id}
                        method='DELETE'
                        onSuccess={() => router.push('/dashboard/agency')}
                      />
                    </>
                  ) : (
                    <Button size='xs' variant='outline' onClick={() => setForm('edit')}>
                      Edit profile
                    </Button>
                  )}
                  <Button size='xs' onClick={() => setShowMoney(true)}>
                    Money
                  </Button>
                </>
              )}
              <AgencyLogin
                agencyId={id}
                label='Login'
                className='h-6 gap-1 px-2 text-xs [&_svg]:mr-0 [&_svg]:size-3'
              />
            </div>
          </div>
          <div className='grid grid-cols-2 divide-x divide-border border-t sm:grid-cols-4'>
            {[
              ['Usable fund', fund?.usableFund],
              ['Ledger balance', fund?.ledgerBalance ?? deposit?.current_balance],
              ['Overdraft limit', fund?.overdraftLimit],
              ['Remaining limit', fund?.remainingLimit]
            ].map(([label, value]) => (
              <div key={String(label)} className='px-3 py-2'>
                <p className='text-[11px] text-muted-foreground'>{label}</p>
                <p className='mt-0.5 text-sm font-semibold tabular-nums'>{money(value)}</p>
              </div>
            ))}
          </div>
        </section>
        <Tabs defaultValue='overview' className='gap-3'>
          <TabsList variant='line' className='h-8 w-full justify-start border-b'>
            <TabsTrigger value='overview' className='flex-none px-3 text-xs'>
              Overview
            </TabsTrigger>
            <TabsTrigger value='users' className='flex-none px-3 text-xs'>
              Users ({data.users?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value='about' className='flex-none px-3 text-xs'>
              About & documents
            </TabsTrigger>
          </TabsList>
          <TabsContent value='overview' className='space-y-3'>
            <div className='grid gap-3 md:grid-cols-2'>
              <Info
                title='Financial overview'
                values={{
                  'Lifetime credit': money(deposit?.lifetime_credit),
                  'Lifetime debit': money(deposit?.lifetime_debit),
                  'Current balance': money(deposit?.current_balance)
                }}
              />
              <Info
                title='Bookings'
                values={{
                  Total: bookings?.total_original_bookings,
                  Pending: bookings?.pending_bookings,
                  Issued: bookings?.issued_bookings,
                  Reissued: bookings?.reissued_bookings,
                  Cancelled: bookings?.cancelled_bookings
                }}
              />
            </div>
            <section className='rounded-lg border bg-card p-3'>
              <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
                <h2 className='text-xs font-semibold'>Access & permissions</h2>
                <div className='flex flex-wrap gap-3'>
                  <AgencyToggle
                    id={id}
                    value={!!data.status}
                    disabled={!canWrite || data.is_registration_request}
                  />
                  <AgencyToggle
                    id={id}
                    kind='reputation'
                    value={data.reputation === 'OKAY'}
                    disabled={!canWrite || data.is_registration_request}
                  />
                </div>
              </div>
              <div className='grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-5'>
                {[
                  ['Booking', data.book_permission],
                  ['Partial payment', data.partial_payment_permission],
                  ['Group fare', data.group_fare_permission],
                  ['Overdraft', data.overdraft_permission],
                  ['Hotel markup', !!data.hotel_markup_set]
                ].map(([label, enabled]) => (
                  <div
                    key={String(label)}
                    className='flex items-center justify-between gap-2 rounded-md bg-muted/40 px-2 py-1.5 text-xs'
                  >
                    <span>{label}</span>
                    <span
                      className={enabled ? 'font-medium text-primary' : 'text-muted-foreground'}
                    >
                      {enabled ? 'On' : 'Off'}
                    </span>
                  </div>
                ))}
              </div>
              <dl className='mt-2 grid grid-cols-2 gap-2 border-t pt-2 text-xs sm:grid-cols-3'>
                {Object.entries({
                  'Commission set': data.commission_set_name,
                  'Hotel markup set': data.hotel_markup_set,
                  Commission: data.commission
                }).map(([label, value]) => (
                  <div key={label}>
                    <dt className='text-muted-foreground'>{label}</dt>
                    <dd className='mt-0.5 font-medium'>{value || '-'}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </TabsContent>
          <TabsContent value='users'>
            <AgencyUsers agencyId={id} users={data.users ?? []} canWrite={canWrite} />
          </TabsContent>
          <TabsContent value='about'>
            <div className='grid items-start gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'>
              <Info
                title='Agency information'
                values={{
                  Email: data.email,
                  Phone: data.phone,
                  Address: data.address,
                  Country: data.country,
                  City: data.city,
                  Created: data.created_at?.replace('T', ' ').slice(0, 16),
                  'Created by': data.created_by,
                  Reference: data.ref_id,
                  Reputation: data.reputation
                }}
              />
              <div className='space-y-3'>
                <Info
                  title='Key account manager'
                  values={{
                    Name: data.key_account_manager?.name,
                    Email: data.key_account_manager?.email,
                    Phone: data.key_account_manager?.phone
                  }}
                />
                <section className='space-y-2 rounded-lg border bg-card p-3'>
                  <h2 className='text-xs font-semibold'>Documents</h2>
                  <div className='flex flex-wrap gap-2'>
                    <AgencyDocument path={data.trade_license} label='Trade license' />
                    <AgencyDocument path={data.caab} label='CAAB certificate' />
                  </div>
                </section>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      {form && canWrite && (
        <AgencyForm key={form + id} mode={form} data={data} onClose={() => setForm(null)} />
      )}
      {showMoney && canWrite && (
        <AgencyMoney
          agencyId={id}
          balance={fund?.ledgerBalance ?? deposit?.current_balance ?? 0}
          onClose={() => setShowMoney(false)}
        />
      )}
    </PageContainer>
  );
}
