'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { HotelInfo } from '@/features/hotel-booking/components/hotel-info';
import { BookingStatus } from './booking-status';
import { AgencyDocument } from '@/features/agency/components/agency-actions';
import ExportBookedPassengerPDF from '@/features/flight-booking/components/details/elements/ExportPassengerPDF';
import PnrSplit from '@/features/refund-reissue-void/components/pnr-split';
import { hostedImage, minutesToHoursMinutes } from '@/features/flight-booking/utils';
import { overdraftDate, overdraftMoney } from '@/features/agency-overdraft/utils';
import { useB2cAccess } from '../hooks/use-b2c-access';
import { b2cQueries, invalidateB2cBookings } from '../api/queries';
import { b2cRequest } from '../api/service';
import { BookingAction } from './booking-actions';
import { UpdateBooking } from './update-booking';
import { TicketOptions } from './ticket-options';
import { BookingInvoices } from './booking-invoices';
export function B2cBookingDetails({ id }: { id: number }) {
  const { profileQuery, canRead, canWrite } = useB2cAccess();
  const client = useQueryClient();
  const [action, setAction] = useState<
    'update' | 'cancel' | 'assign' | 'ticket' | 'invoices' | null
  >(null);
  const query = useQuery({ ...b2cQueries.detail(id), enabled: canRead });
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  if (!canRead) return <PageContainer access={false}>{null}</PageContainer>;
  if (query.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  const raw = query.data?.data;
  if (query.isError || !raw)
    return (
      <PageContainer pageTitle='B2C flight booking'>
        <p className='mb-2 text-destructive'>{query.error?.message || 'Booking not found'}</p>
        <Button size='sm' onClick={() => void query.refetch()}>
          Retry
        </Button>
        <Link className='ml-3 text-primary underline' href='/dashboard/b2c-flight-booking'>
          Back to bookings
        </Link>
      </PageContainer>
    );
  const data = {
    ...raw,
    segment: raw.segment ?? [],
    traveler: raw.traveler ?? [],
    trackings: raw.trackings ?? [],
    invoices: raw.invoices ?? []
  };
  const status = data.booking_status || data.status;
  return (
    <PageContainer
      pageTitle={data.route || 'B2C flight booking'}
      pageDescription={'Booking #' + id + ' | ' + data.pnr_code}
      pageHeaderAction={
        <>
          <Link
            className='inline-flex h-6 items-center rounded-md border px-2 text-xs hover:bg-accent'
            href='/dashboard/b2c-flight-booking'
          >
            Back
          </Link>
          <Button
            size='xs'
            variant='outline'
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
        </>
      }
    >
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center gap-1.5 rounded-lg border bg-card p-2'>
          <ExportBookedPassengerPDF travelerData={data.traveler} />
          <Button
            size='xs'
            variant='outline'
            disabled={!data.segment.length || !data.traveler.length}
            onClick={() => setAction('ticket')}
          >
            Download ticket
          </Button>
          <Button size='xs' variant='outline' onClick={() => setAction('invoices')}>
            Invoices ({data.invoices.length})
          </Button>
          {canWrite && (
            <>
              <Button size='xs' onClick={() => setAction('update')}>
                Update booking
              </Button>
              <Button size='xs' variant='outline' onClick={() => setAction('assign')}>
                Assign staff
              </Button>
              {!['issued', 'booking-cancelled', 'cancelled'].includes(status) && (
                <Button size='xs' variant='destructive' onClick={() => setAction('cancel')}>
                  Cancel booking
                </Button>
              )}
              {data.traveler.length > 0 && (
                <PnrSplit
                  data={data}
                  id={String(id)}
                  onSplit={(body) =>
                    b2cRequest('/' + id + '/split-pnr-new-booking', {
                      method: 'POST',
                      body: JSON.stringify(body)
                    })
                  }
                  onSaved={() => invalidateB2cBookings(client)}
                />
              )}
            </>
          )}
        </div>
        <div className='grid items-start gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]'>
          <div className='min-w-0 space-y-3 rounded-lg bg-primary/5 p-3 dark:bg-card'>
            <div className='flex flex-wrap items-center gap-2'>
              <h2 className='text-base font-medium'>{data.route}</h2>
              <BookingStatus status={status} />
              <Badge variant='outline' className='text-[10px]'>
                {data.api}
              </Badge>
            </div>
            <HotelInfo
              title='Booking information'
              values={{
                'Booking ID': id,
                PNR: data.pnr_code,
                'Airline PNR': data.airline_pnr,
                Created: overdraftDate(data.created_at),
                'Issue before': overdraftDate(data.ticket_issue_last_time),
                Refundable: data.refundable ? 'Yes' : 'No',
                Journey: data.journey_type,
                Passengers: data.total_passenger,
                'Provider booking ID': data.api_booking_id,
                Remarks: data.remarks
              }}
            />
            <section className='overflow-hidden rounded-lg border bg-card'>
              <h3 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>
                Flight information
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    {[
                      'Airline / Flight',
                      'Route',
                      'Departure',
                      'Arrival',
                      'Class / Baggage',
                      'Duration'
                    ].map((label) => (
                      <TableHead key={label} className='h-8 text-xs'>
                        {label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.segment.map((s, index) => (
                    <TableRow key={s.id ?? index} className='even:bg-muted/20'>
                      <TableCell className='py-2 text-xs font-medium'>
                        {s.airline}
                        <p className='text-[10px] text-muted-foreground'>
                          {s.airline_code} {s.flight_number}
                        </p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {s.origin} &rarr; {s.destination}
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {s.departure_date?.slice(0, 10)}
                        <p className='text-[10px]'>{s.departure_time?.slice(0, 5)}</p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {s.arrival_date?.slice(0, 10)}
                        <p className='text-[10px]'>{s.arrival_time?.slice(0, 5)}</p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {s.class}
                        <p className='text-[10px] text-muted-foreground'>{s.baggage}</p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {minutesToHoursMinutes(s.duration).time}
                        <p className='text-[10px] text-muted-foreground'>{s.stoppage} stops</p>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
            <section className='overflow-hidden rounded-lg border bg-card'>
              <h3 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>
                Passenger information
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    {[
                      'Passenger',
                      'Passport',
                      'Contact',
                      'Ticket',
                      'Baggage',
                      'Payable',
                      'Documents'
                    ].map((label) => (
                      <TableHead key={label} className='h-8 text-xs'>
                        {label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.traveler.map((t) => (
                    <TableRow key={t.id} className='even:bg-muted/20'>
                      <TableCell className='py-2 text-xs font-medium'>
                        {t.reference || t.title} {t.first_name} {t.last_name}
                        <p className='text-[10px] font-normal text-muted-foreground'>
                          {t.type} | {t.gender} | {t.date_of_birth?.slice(0, 10)}
                        </p>
                        <p className='text-[10px] text-muted-foreground'>{t.nationality}</p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {t.passport_number}
                        <p className='text-[10px] text-muted-foreground'>
                          {t.passport_expiry_date?.slice(0, 10)}
                        </p>
                        <p className='text-[10px]'>{t.issuing_country}</p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {t.contact_number}
                        <p className='text-[10px]'>{t.email}</p>
                        <p className='text-[10px]'>
                          {t.frequent_flyer_airline} {t.frequent_flyer_number}
                        </p>
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {t.ticket_number || '-'}
                        <p className='text-[10px] text-muted-foreground'>{t.ticket_status}</p>
                        <p className='text-[10px]'>{overdraftDate(t.ticket_issued_at)}</p>
                      </TableCell>
                      <TableCell className='max-w-40 py-2 text-xs whitespace-pre-line'>
                        {t.baggage_description}
                      </TableCell>
                      <TableCell className='py-2 text-xs'>
                        {overdraftMoney(t.fare?.payable)}
                        <details className='mt-1 text-[10px]'>
                          <summary className='cursor-pointer text-primary'>Fare details</summary>
                          {Object.entries(t.fare ?? {}).map(([key, value]) => (
                            <p key={key}>
                              {key.replaceAll('_', ' ')} {overdraftMoney(value)}
                            </p>
                          ))}
                        </details>
                      </TableCell>
                      <TableCell className='py-2'>
                        <div className='flex gap-1'>
                          <AgencyDocument path={t.passport_copy} label='Passport' />
                          <AgencyDocument path={t.visa_copy} label='Visa' />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
            {data.child_bookings_recursive?.length > 0 && (
              <section className='flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3 text-xs'>
                <span>Split bookings</span>
                {data.child_bookings_recursive.map((child) => (
                  <Link
                    key={child}
                    className='text-primary underline'
                    href={'/dashboard/b2c-flight-booking/' + child}
                  >
                    #{child}
                  </Link>
                ))}
              </section>
            )}
          </div>
          <aside className='min-w-0 space-y-3'>
            <section className='space-y-2 rounded-lg border bg-card p-3'>
              <h3 className='text-xs font-semibold'>Customer</h3>
              <div className='flex items-center gap-2'>
                <Avatar className='size-9'>
                  <AvatarImage src={hostedImage(data.user_info?.logo || '')} />
                  <AvatarFallback>{data.user_info?.name?.slice(0, 2) || 'U'}</AvatarFallback>
                </Avatar>
                <div className='min-w-0 text-xs'>
                  <p className='font-medium'>{data.user_info?.name}</p>
                  <a
                    className='block break-words text-primary'
                    href={'mailto:' + data.user_info?.email}
                  >
                    {data.user_info?.email}
                  </a>
                  <a href={'tel:' + data.user_info?.phone}>{data.user_info?.phone}</a>
                </div>
              </div>
            </section>
            <Tabs defaultValue='customer' className='overflow-hidden rounded-lg border bg-card'>
              <div className='border-b bg-muted/50 p-1'>
                <TabsList className='h-7'>
                  <TabsTrigger value='customer' className='text-xs'>
                    Customer fare
                  </TabsTrigger>
                  <TabsTrigger value='vendor' className='text-xs'>
                    Vendor fare
                  </TabsTrigger>
                </TabsList>
              </div>
              {['customer', 'vendor'].map((kind) => (
                <TabsContent key={kind} value={kind} className='px-3 pb-3'>
                  <dl className='space-y-2 text-xs'>
                    {Object.entries(
                      kind === 'customer'
                        ? {
                            'Base fare': data.pricing?.base_fare,
                            Tax: data.pricing?.total_tax,
                            Discount: data.pricing?.total_discount,
                            'Convenience fee': data.pricing?.total_convenience_fee,
                            AIT: data.pricing?.ait,
                            Payable:
                              data.pricing?.final_payable_amount ??
                              data.pricing?.final_payable_amoun
                          }
                        : {
                            'Vendor tax': data.pricing?.vendor_tax,
                            'Vendor discount': data.pricing?.vendor_discount,
                            'Convenience fee': data.pricing?.vendor_convenience_fee,
                            'Extra amount': data.pricing?.vendor_extra_amount,
                            'Vendor total': data.pricing?.vendor_amount
                          }
                    ).map(([label, value]) => (
                      <div key={label} className='flex justify-between gap-2'>
                        <dt className='text-muted-foreground'>{label}</dt>
                        <dd className='font-medium tabular-nums'>{overdraftMoney(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </TabsContent>
              ))}
            </Tabs>
            <section className='space-y-3 rounded-lg border bg-card p-3'>
              <h3 className='text-xs font-semibold'>Booking timeline</h3>
              {data.trackings
                .toSorted(
                  (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                )
                .map((tracking, index) => (
                  <div key={index} className='space-y-1 border-l-2 border-primary/30 pl-3 text-xs'>
                    <p>{tracking.message}</p>
                    <p className='text-[10px] text-muted-foreground'>
                      {overdraftDate(tracking.created_at)}
                    </p>
                    <p className='text-[10px] text-muted-foreground'>
                      {tracking.action_taker_name} | {tracking.action_taker_type}
                    </p>
                  </div>
                ))}
              {!data.trackings.length && (
                <p className='text-xs text-muted-foreground'>No tracking events.</p>
              )}
            </section>
          </aside>
        </div>
      </div>
      {action === 'update' && canWrite && (
        <UpdateBooking data={data} onClose={() => setAction(null)} />
      )}
      {(action === 'cancel' || action === 'assign') && canWrite && (
        <BookingAction id={id} action={action} onClose={() => setAction(null)} />
      )}
      {action === 'ticket' && <TicketOptions id={id} onClose={() => setAction(null)} />}
      {action === 'invoices' && (
        <BookingInvoices invoices={data.invoices} onClose={() => setAction(null)} />
      )}
    </PageContainer>
  );
}
