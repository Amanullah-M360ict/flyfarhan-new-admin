'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell
} from '@/components/ui/table';
import { useFareAccess } from '../hooks/use-fare-access';
import { fareBookingsQuery } from '../api/queries';
import { AgencyDocument } from '@/features/agency/components/agency-actions';
const amount = (value: unknown) =>
  Number(value ?? 0).toLocaleString('en-BD', { maximumFractionDigits: 2 });
export function FareBookings({ id }: { id: number }) {
  const access = useFareAccess();
  const query = useQuery({ ...fareBookingsQuery(id), enabled: access.canRead });
  const bookings = query.data?.data ?? [];
  return (
    <PageContainer
      pageTitle={'Group fare #' + id + ' ? Bookings'}
      pageDescription={bookings.length + ' bookings'}
      isLoading={access.loading}
      access={access.loading || access.canRead}
      pageHeaderAction={
        <>
          <Button
            size='sm'
            variant='outline'
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
          <Button
            size='sm'
            variant='outline'
            render={<Link href='/dashboard/group-fare-list?status=true' />}
          >
            Back to group fares
          </Button>
        </>
      }
    >
      <div className='space-y-3'>
        {query.isPending ? (
          <p className='text-sm text-muted-foreground'>Loading bookings?</p>
        ) : query.isError ? (
          <p role='alert' className='text-sm text-destructive'>
            {query.error.message}
          </p>
        ) : !bookings.length ? (
          <p className='rounded-xl border p-6 text-center text-sm text-muted-foreground'>
            No bookings for this group fare.
          </p>
        ) : (
          bookings.map((booking) => (
            <section key={booking.id} className='rounded-xl border bg-card p-3'>
              <div className='flex flex-wrap items-center gap-x-5 gap-y-2 text-xs'>
                <div className='mr-auto'>
                  <p className='text-sm font-medium'>
                    {booking.agency_info?.name || 'Agency'}{' '}
                    <span className='text-muted-foreground'>#{booking.id}</span>
                  </p>
                  <p className='mt-1 text-muted-foreground'>{booking.agency_info?.email}</p>
                </div>
                <Badge variant='outline'>{booking.status}</Badge>
                <div>
                  {booking.flight_info?.origin} ? {booking.flight_info?.destination}
                  <p className='mt-1 text-muted-foreground'>
                    {String(booking.flight_info?.travel_date ?? '')}
                  </p>
                </div>
                <div>
                  {booking.total_passenger} passengers
                  <p className='mt-1 text-muted-foreground'>
                    PNR {booking.flight_info?.pnr || '?'}
                  </p>
                </div>
                <div>
                  BDT {amount(booking.applied_b2b_price)}
                  <p className='mt-1 text-muted-foreground'>
                    Debited {amount(booking.amount_debited)}
                  </p>
                </div>
                <Badge variant='outline'>
                  {booking.is_ticket_sent ? 'Ticket sent' : 'Ticket not sent'}
                </Badge>
              </div>
              <details className='mt-3 border-t pt-2 text-xs'>
                <summary className='cursor-pointer font-medium'>
                  Passenger details ({booking.pax?.length ?? 0})
                </summary>
                <div className='mt-2 overflow-x-auto'>
                  <Table className='text-xs'>
                    <TableHeader>
                      <TableRow>
                        {[
                          'Reference / passenger',
                          'Birth / gender',
                          'Passport / expiry',
                          'Contact',
                          'Documents'
                        ].map((label) => (
                          <TableHead key={label}>{label}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(booking.pax ?? []).map((pax) => (
                        <TableRow key={pax.id}>
                          <TableCell>
                            {pax.first_name} {pax.last_name}
                            <div className='text-muted-foreground'>{pax.reference}</div>
                          </TableCell>
                          <TableCell>
                            {pax.date_of_birth}
                            <div className='text-muted-foreground'>{pax.gender}</div>
                          </TableCell>
                          <TableCell>
                            {pax.passport_number}
                            <div className='text-muted-foreground'>{pax.passport_exp_date}</div>
                          </TableCell>
                          <TableCell>
                            {pax.email}
                            <div className='text-muted-foreground'>{pax.phone}</div>
                          </TableCell>
                          <TableCell>
                            <div className='flex gap-2'>
                              <AgencyDocument
                                path={pax.passport_copy ?? undefined}
                                label='Passport'
                              />
                              <AgencyDocument path={pax.visa_copy ?? undefined} label='Visa' />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </details>
            </section>
          ))
        )}
      </div>
    </PageContainer>
  );
}
