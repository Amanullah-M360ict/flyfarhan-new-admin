'use client';
import { useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { AgencyDocument } from '@/features/agency/components/agency-actions';
import { groupBookingDetailQuery, invalidateFares } from '../api/queries';
import { sendGroupTicket, updateGroupBooking } from '../api/service';
import { groupDate, groupMoney, tripName, GroupBookingStatus } from '../booking-format';
import { BookingTicketPanel } from './booking-ticket-panel';
function Fields({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className='grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3'>
      {items.map(([label, value]) => (
        <div key={label} className='min-w-0'>
          <dt className='text-xs text-muted-foreground'>{label}</dt>
          <dd className='mt-0.5 break-words text-sm'>{value ?? '-'}</dd>
        </div>
      ))}
    </dl>
  );
}
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='space-y-3 rounded-lg border p-3'>
      <h3 className='text-sm font-semibold'>{title}</h3>
      {children}
    </section>
  );
}
export default function BookingDetailsSheet({
  id,
  canWrite,
  onClose
}: {
  id: number;
  canWrite: boolean;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const submitting = useRef(false);
  const query = useQuery(groupBookingDetailQuery(id));
  const data = query.data?.data;
  const [action, setAction] = useState<'issued' | 'cancelled' | 'send' | null>(null);
  const pending = useIsMutating({ mutationKey: ['group-fare', 'booking-action'] }) > 0;
  const mutation = useMutation({
    mutationKey: ['group-fare', 'booking-action', id],
    retry: false,
    mutationFn: (next: 'issued' | 'cancelled' | 'send') => {
      if (!canWrite || !data) throw new Error('Booking action is unavailable');
      if (next === 'send' && data.status !== 'issued')
        throw new Error('Only issued bookings can send tickets');
      if (next !== 'send' && ['issued', 'cancelled'].includes(data.status))
        throw new Error('Booking status has already changed. Please refresh.');
      return next === 'send'
        ? sendGroupTicket(data.flight_id, id)
        : updateGroupBooking(data.flight_id, id, next);
    },
    onSuccess: async (result) => {
      toast.success(result.message || 'Booking updated');
      setAction(null);
      await invalidateFares(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const fare = data?.group_fare,
    invoice = data?.invoice;
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <SheetContent
        side='right'
        showCloseButton={!pending}
        className='gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-4xl'
      >
        <SheetHeader className='shrink-0 border-b pr-14'>
          <SheetTitle>Group booking #{id}</SheetTitle>
          <SheetDescription>Booking, passenger, invoice and ticket details.</SheetDescription>
        </SheetHeader>
        <div className='min-h-0 flex-1 space-y-4 overflow-y-auto p-4'>
          {query.isPending ? (
            <p role='status' className='py-10 text-center text-sm text-muted-foreground'>
              Loading booking details...
            </p>
          ) : query.isError || !data ? (
            <div role='alert' className='space-y-3 text-sm text-destructive'>
              <p>{query.error?.message || 'Booking details not found.'}</p>
              <Button size='sm' variant='outline' onClick={() => void query.refetch()}>
                Retry
              </Button>
            </div>
          ) : (
            <>
              <div className='flex flex-wrap items-center gap-2'>
                <GroupBookingStatus status={data.status} />
                <span className='mr-auto text-xs text-muted-foreground'>
                  Fare #{data.flight_id}
                </span>
                <Button
                  size='xs'
                  variant='outline'
                  disabled={query.isFetching || pending}
                  onClick={() => void query.refetch()}
                >
                  Refresh
                </Button>
                {canWrite && (
                  <>
                    {data.status !== 'issued' && data.status !== 'cancelled' ? (
                      <>
                        <Button size='xs' disabled={pending} onClick={() => setAction('issued')}>
                          Issue booking
                        </Button>
                        <Button
                          size='xs'
                          variant='destructive'
                          disabled={pending}
                          onClick={() => setAction('cancelled')}
                        >
                          Cancel booking
                        </Button>
                      </>
                    ) : data.status === 'issued' ? (
                      <Button
                        size='xs'
                        variant='outline'
                        disabled={pending}
                        onClick={() => setAction('send')}
                      >
                        {data.is_ticket_sent ? 'Send ticket again' : 'Send ticket'}
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
              <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
                {[
                  ['Applied B2B price', groupMoney(data.applied_b2b_price)],
                  ['Original B2B price', groupMoney(data.original_b2b_price)],
                  ['Passengers', data.total_passenger],
                  ['PNR', fare?.pnr || data.flight_info?.pnr || '-']
                ].map(([label, value]) => (
                  <div key={label} className='rounded-lg border bg-muted/30 p-3'>
                    <p className='text-xs text-muted-foreground'>{label}</p>
                    <p className='mt-1 break-words text-base font-semibold tabular-nums'>{value}</p>
                  </div>
                ))}
              </div>
              <Section title='Booking information'>
                <Fields
                  items={[
                    ['Booking ID', data.id],
                    ['Created', groupDate(data.created_at, true)],
                    ['Updated', groupDate(data.updated_at, true)],
                    ['Created by', data.created_by || '-'],
                    ['Fare ID', data.flight_id],
                    [
                      'Debited amount',
                      data.amount_debited === undefined
                        ? '-'
                        : 'BDT ' + groupMoney(data.amount_debited)
                    ]
                  ]}
                />
                {data.customer_note && (
                  <div className='rounded-md bg-muted/40 p-3 text-sm'>
                    <p className='mb-1 text-xs text-muted-foreground'>Customer note</p>
                    <p className='whitespace-pre-wrap'>{data.customer_note}</p>
                  </div>
                )}
              </Section>
              <Section title='Flight information'>
                <Fields
                  items={[
                    [
                      'Route',
                      fare?.route ||
                        [
                          fare?.origin || data.flight_info?.origin,
                          fare?.destination || data.flight_info?.destination
                        ]
                          .filter(Boolean)
                          .join(' - ') ||
                        '-'
                    ],
                    ['Trip type', tripName(fare?.type || data.flight_info?.type)],
                    ['Travel date', groupDate(fare?.travel_date || data.flight_info?.travel_date)],
                    ['Return date', groupDate(fare?.return_date)],
                    ['Airline', fare?.carrier_name || fare?.carrier_code || '-'],
                    ['Vendor', fare?.vendor || '-'],
                    ['Class', fare?.availability?.fare_class || '-'],
                    [
                      'Baggage',
                      fare?.availability
                        ? `${fare.availability.baggage_weight ?? 0} ${fare.availability.baggage_unit || ''}`
                        : '-'
                    ],
                    [
                      'Hand baggage',
                      fare?.availability
                        ? `${fare.availability.hand_baggage_weight ?? 0} ${fare.availability.hand_baggage_unit || ''}`
                        : '-'
                    ],
                    ['Meal', fare?.availability?.is_meal_provided ? 'Included' : 'Not included'],
                    [
                      'Refundable',
                      fare?.refundable === undefined ? '-' : fare.refundable ? 'Yes' : 'No'
                    ],
                    ['Group country', fare?.group_country_name || '-']
                  ]}
                />
                {(fare?.leg_descriptions ?? []).map((leg, index) => (
                  <div
                    key={leg.id ?? index}
                    className='grid gap-2 rounded-md bg-muted/30 p-3 text-xs sm:grid-cols-2'
                  >
                    <div>
                      <p className='font-medium'>{leg.origin}</p>
                      <p className='mt-1 text-muted-foreground'>
                        Departure {groupDate(leg.departure_timestamp, true)}
                      </p>
                    </div>
                    <div>
                      <p className='font-medium'>{leg.destination}</p>
                      <p className='mt-1 text-muted-foreground'>
                        Arrival {groupDate(leg.arrival_timestamp, true)}
                      </p>
                    </div>
                  </div>
                ))}
                {fare?.extra_description && (
                  <p className='whitespace-pre-wrap text-sm'>{fare.extra_description}</p>
                )}
              </Section>
              <Section title={'Passengers (' + (data.pax?.length ?? 0) + ')'}>
                {data.pax?.length ? (
                  <div className='space-y-3'>
                    {data.pax.map((pax) => (
                      <div key={pax.id} className='rounded-lg border bg-muted/15 p-3'>
                        <h4 className='mb-3 text-sm font-semibold'>
                          {pax.reference} {pax.first_name} {pax.last_name}
                        </h4>
                        <Fields
                          items={[
                            ['Type', pax.type || '-'],
                            ['Gender', pax.gender || '-'],
                            ['Date of birth', groupDate(pax.date_of_birth)],
                            ['Passport', pax.passport_number || '-'],
                            ['Passport expiry', groupDate(pax.passport_exp_date)],
                            ['Phone', pax.phone || '-'],
                            ['Email', pax.email || '-']
                          ]}
                        />
                        <div className='mt-3 flex flex-wrap items-center gap-2'>
                          <AgencyDocument
                            path={pax.passport_copy ?? undefined}
                            label='Passport copy'
                          />
                          <AgencyDocument path={pax.visa_copy ?? undefined} label='Visa copy' />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className='text-xs text-muted-foreground'>
                    No passenger information available.
                  </p>
                )}
              </Section>
              <Section title='Invoice & payments'>
                {invoice ? (
                  <>
                    <Link
                      className='text-sm font-medium text-primary underline'
                      href={'/dashboard/agency-invoice/' + invoice.id}
                    >
                      {invoice.invoice_number}
                    </Link>
                    <Fields
                      items={[
                        ['Total amount', 'BDT ' + groupMoney(invoice.total_amount)],
                        ['Paid', 'BDT ' + groupMoney(invoice.amount_paid)],
                        [
                          'Due',
                          <span
                            key='invoice-due'
                            className={Number(invoice.due) > 0 ? 'text-destructive' : ''}
                          >
                            BDT {groupMoney(invoice.due)}
                          </span>
                        ],
                        ['Refunded', 'BDT ' + groupMoney(invoice.amount_refunded)],
                        ['Due deadline', groupDate(invoice.due_clear_last_date, true)],
                        [
                          'Invoice status',
                          invoice.is_expired ? 'Expired' : invoice.is_active ? 'Active' : 'Inactive'
                        ],
                        ['Created', groupDate(invoice.created_at, true)],
                        ['Created by', invoice.created_by || '-'],
                        ['Reference', invoice.ref_type || '-']
                      ]}
                    />
                    {invoice.description && (
                      <p className='whitespace-pre-wrap text-xs text-muted-foreground'>
                        {invoice.description}
                      </p>
                    )}
                    <div className='overflow-x-auto'>
                      <Table className='text-xs'>
                        <TableHeader>
                          <TableRow>
                            {[
                              'Payment ID',
                              'Type',
                              'Amount (BDT)',
                              'Date',
                              'Details',
                              'Reference'
                            ].map((label) => (
                              <TableHead key={label}>{label}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {invoice.payments?.length ? (
                            invoice.payments.map((payment) => (
                              <TableRow key={payment.id}>
                                <TableCell>{payment.id}</TableCell>
                                <TableCell>{payment.type}</TableCell>
                                <TableCell>{groupMoney(payment.amount)}</TableCell>
                                <TableCell>{groupDate(payment.date, true)}</TableCell>
                                <TableCell className='max-w-56 whitespace-normal'>
                                  {payment.details}
                                </TableCell>
                                <TableCell>{payment.ref}</TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={6} className='text-muted-foreground'>
                                No payment records.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </>
                ) : (
                  <p className='text-xs text-muted-foreground'>No invoice attached.</p>
                )}
              </Section>
              <Section title='Agency information'>
                <Fields
                  items={[
                    ['Agency', data.agency_info?.name || '-'],
                    ['Agency ID', data.agency_info?.id || '-'],
                    ['Email', data.agency_info?.email || '-']
                  ]}
                />
                {data.agency_info?.id && (
                  <Link
                    className='inline-block text-xs text-primary underline'
                    href={'/dashboard/agency/' + data.agency_info.id}
                  >
                    View agency
                  </Link>
                )}
              </Section>
              <BookingTicketPanel fareId={data.flight_id} canWrite={canWrite} />
            </>
          )}
        </div>
        <Dialog
          open={action !== null}
          onOpenChange={(open) => {
            if (!open && !pending) setAction(null);
          }}
        >
          <DialogContent showCloseButton={!pending} className='sm:max-w-[420px]'>
            <DialogHeader>
              <DialogTitle>
                {action === 'send'
                  ? 'Send ticket?'
                  : action === 'issued'
                    ? 'Issue booking?'
                    : 'Cancel booking?'}
              </DialogTitle>
            </DialogHeader>
            <p className='text-sm text-muted-foreground'>Confirm this action for booking #{id}.</p>
            <div className='flex justify-end gap-2'>
              <Button
                size='sm'
                variant='outline'
                disabled={pending}
                onClick={() => setAction(null)}
              >
                Back
              </Button>
              <LoadingButton
                size='sm'
                variant={action === 'cancelled' ? 'destructive' : 'default'}
                loading={mutation.isPending}
                disabled={pending && !mutation.isPending}
                onClick={async () => {
                  if (!action || pending || submitting.current) return;
                  submitting.current = true;
                  try {
                    await mutation.mutateAsync(action).catch(() => {});
                  } finally {
                    submitting.current = false;
                  }
                }}
              >
                Confirm
              </LoadingButton>
            </div>
          </DialogContent>
        </Dialog>
      </SheetContent>
    </Sheet>
  );
}
