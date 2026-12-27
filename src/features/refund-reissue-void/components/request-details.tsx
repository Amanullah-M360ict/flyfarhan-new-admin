'use client';
import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import {
  GetAllStaff,
  b2bFlightBookingDetails,
  invalidateBookingRecords
} from '@/features/flight-booking/api/service';
import { invoiceKey } from '@/features/agency-invoice/api/service';
import { requestApi, requestKey } from '../api/service';
import type { TRefundReissue } from '../api/types';
import {
  airlineStatusLabel,
  airlineStatusLabels,
  supportsAirlineTracking
} from '../external-status';
import PnrSplit from './pnr-split';
type History = {
  id: string;
  previous_status: string | null;
  external_status: string;
  public_note: string | null;
  internal_note: string | null;
  changed_by: number | null;
  created_at: string;
};
function Info({
  title,
  values,
  wide = false
}: {
  title: string;
  values: Record<string, unknown>;
  wide?: boolean;
}) {
  return (
    <section className='overflow-hidden rounded-[5px] border bg-card'>
      <h3 className='flex items-center gap-2 bg-muted px-3 py-1.5 text-xs font-medium'>
        <Icons.info className='size-3.5' />
        {title}
      </h3>
      <dl
        className={cn(
          'grid grid-cols-2 gap-x-4 gap-y-2 p-3 sm:grid-cols-3',
          wide && 'lg:grid-cols-4 xl:grid-cols-7'
        )}
      >
        {Object.entries(values).map(([label, value]) => (
          <div key={label} className='min-w-0 rounded-[5px] bg-muted/40 px-2 py-1.5'>
            <dt className='text-xs text-muted-foreground'>{label}</dt>
            <dd className='break-words text-sm font-medium'>
              {value == null || value === '' ? '-' : String(value)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function RequestDetails({
  request: r,
  canWrite,
  adminId
}: {
  request: TRefundReissue;
  canWrite: boolean;
  adminId?: number;
}) {
  const client = useQueryClient();
  const lock = useRef(false);
  const [action, setAction] = useState('');
  const [form, setForm] = useState<Record<string, string>>({});
  const [historyPage, setHistoryPage] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const endpoint = `/${r.flight_booking_id}/${r.id}`;
  const booking = useQuery({
    queryKey: ['b2b-flight-booking', 'detail', String(r.flight_booking_id)],
    enabled: !!r.flight_booking_id,
    queryFn: ({ signal }) => b2bFlightBookingDetails(String(r.flight_booking_id), signal)
  });
  const staff = useQuery({
    queryKey: ['b2b-flight-booking', 'staff'],
    enabled: action === 'assign' && canWrite,
    queryFn: ({ signal }) => GetAllStaff(signal)
  });
  const history = useQuery({
    queryKey: [...requestKey, 'history', r.id, historyPage],
    enabled: showHistory && supportsAirlineTracking(r),
    queryFn: ({ signal }) =>
      requestApi<History[]>(endpoint + `/external-history?skip=${historyPage * 20}&limit=20`, {
        signal
      })
  });
  const mutation = useMutation({
    mutationFn: async () => {
      if (lock.current) throw new Error('A request is already running');
      lock.current = true;
      try {
        const body: Record<string, string | number> = {};
        for (const [key, value] of Object.entries(form))
          if (value.trim())
            body[key] = ['used_amount', 'penalty_amount', 'fare_difference', 'staff_id'].includes(
              key
            )
              ? Number(value)
              : value.trim();
        if (action === 'reject' && !form.reject_reason?.trim())
          throw new Error('Enter a rejection reason.');
        if (action === 'assign' && !Number(form.staff_id))
          throw new Error('Select a staff member.');
        if (action === 'external-status') {
          if (!form.external_status || !(form.external_status in airlineStatusLabels))
            throw new Error('Select an airline status.');
          const previous = r.external_status;
          const needsNote =
            (previous === 'AIRLINE_PENDING' && form.external_status === 'AIRLINE_SUBMITTED') ||
            (previous !== form.external_status &&
              (previous === 'AIRLINE_REFUNDED' || previous === 'AIRLINE_REJECTED'));
          if (needsNote && !form.public_note?.trim() && !form.internal_note?.trim())
            throw new Error('Enter a public or internal note for this correction.');
        }
        return await requestApi(endpoint + '/' + (action === 'reject' ? 'complete' : action), {
          method: action === 'external-status' ? 'PATCH' : 'POST',
          body: JSON.stringify(body)
        });
      } finally {
        lock.current = false;
      }
    },
    onSuccess: async (result) => {
      toast.success(result.message || 'Request updated');
      setAction('');
      setForm({});
      await Promise.all([
        client.invalidateQueries({ queryKey: requestKey }),
        invalidateBookingRecords(client),
        client.invalidateQueries({ queryKey: invoiceKey }),
        client.invalidateQueries({ queryKey: ['overview'] })
      ]);
    },
    onError: (error) => toast.error(error.message)
  });
  function openAction(next: string) {
    setForm(next === 'external-status' ? { external_status: r.external_status || '' } : {});
    setAction(next);
  }
  const active = r.status !== 'COMPLETED' && r.status !== 'REJECTED';
  const canTrack =
    canWrite && r.staff_id === adminId && r.status === 'PROCESSING' && r.client_accepts === true;
  const fields: Record<string, string> =
    action === 'process'
      ? {
          ...(r.request_type === 'REFUND' ? { used_amount: 'Used amount' } : {}),
          ...(['REFUND', 'REISSUE'].includes(r.request_type)
            ? { penalty_amount: 'Penalty amount' }
            : {}),
          ...(r.request_type === 'REISSUE' ? { fare_difference: 'Fare difference' } : {}),
          admin_note: 'Admin note',
          deadline: 'Client acceptance deadline'
        }
      : action === 'reject'
        ? { reject_reason: 'Rejection reason' }
        : action === 'external-status'
          ? { public_note: 'Public note', internal_note: 'Internal note' }
          : {};
  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-2 rounded-[5px] border-b bg-muted/30 px-3 py-2'>
        {r.flight_booking_id && (
          <Link
            className='text-primary underline'
            href={'/dashboard/flight-booking/' + r.flight_booking_id}
          >
            View booking #{r.flight_booking_id}
          </Link>
        )}
        {canWrite && active && r.flight_booking_id && (
          <>
            {r.status !== 'PROCESSING' && (
              <Button size='sm' onClick={() => openAction('process')}>
                Process
              </Button>
            )}
            <Button size='sm' variant='outline' onClick={() => openAction('complete')}>
              Complete
            </Button>
            <Button size='sm' variant='destructive' onClick={() => openAction('reject')}>
              Reject
            </Button>
            {r.staff_status === 'NOT_ASSIGNED' && (
              <Button size='sm' variant='outline' onClick={() => openAction('assign')}>
                Assign staff
              </Button>
            )}
            {r.status === 'PROCESSING' && r.request_type === 'REISSUE' && booking.data?.data && (
              <PnrSplit data={booking.data.data} id={String(r.flight_booking_id)} />
            )}
          </>
        )}
      </div>
      {booking.isError && (
        <p className='text-destructive'>
          Booking details could not load.{' '}
          <Button size='sm' variant='outline' onClick={() => void booking.refetch()}>
            Retry
          </Button>
        </p>
      )}
      <div className='grid grid-cols-1 items-start gap-2 xl:grid-cols-6'>
        <div className='min-w-0 space-y-3 rounded-[5px] bg-primary/5 p-3 dark:bg-card xl:col-span-4'>
          <div className='flex flex-wrap items-center gap-2'>
            <h2 className='text-lg font-medium'>{r.booking?.route || r.request_type}</h2>
            <Badge variant='outline'>{r.status}</Badge>
            <Badge>{r.booking?.api || r.request_type}</Badge>
          </div>
          <div className='grid grid-cols-2 gap-2 lg:grid-cols-4'>
            {[
              ['Booking amount', r.booking?.booking_amount],
              ['Payable', r.charges?.payable],
              ['Refund amount', r.charges ? r.charges.original_amount - r.charges.payable : null],
              ['Service charge', r.charges?.service_charge]
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className={cn(
                  'rounded-[5px] bg-card px-3 py-2',
                  label === 'Refund amount' && 'bg-primary/10'
                )}
              >
                <p className='text-xs text-muted-foreground'>{label}</p>
                <p className='mt-1 text-sm font-semibold tabular-nums'>
                  {value == null
                    ? '-'
                    : 'BDT ' + Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>
          <Info
            title='Booking information'
            values={{
              API: r.booking?.api,
              PNR: r.booking?.pnr,
              Route: r.booking?.route,
              Carrier: r.booking?.plating_carrier,
              Refundable: r.booking?.refundable ? 'Yes' : 'No',
              Created: r.booking?.created_at,
              Issued: r.booking?.issued_at,
              'Travel date': r.booking?.travel_date,
              'Booking amount': r.booking?.booking_amount
            }}
          />
          <Info
            title='Charges'
            values={{
              'Original amount': r.charges?.original_amount,
              'Used fare': r.charges?.used_fare,
              'Penalty charge': r.charges?.penalty_charge,
              'Service charge': r.charges?.service_charge,
              'Fare difference': r.charges?.fare_diff_charge,
              Payable: r.charges?.payable,
              'Refund amount': r.charges ? r.charges.original_amount - r.charges.payable : null
            }}
          />
          <section className='overflow-hidden rounded-[5px] border bg-card'>
            <h3 className='flex items-center gap-2 bg-muted px-3 py-1.5 text-xs font-medium'>
              <Icons.teams className='size-3.5' />
              Passenger information
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  {[
                    'Name',
                    'Type',
                    'Ticket number',
                    'Base fare',
                    'Tax',
                    'Discount',
                    'Convenience fee',
                    'AIT',
                    'Payable',
                    'Total price',
                    'Vendor total'
                  ].map((label) => (
                    <TableHead key={label} className='h-8 text-xs'>
                      {label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {r.travelers?.map((t) => (
                  <TableRow key={t.id} className='odd:bg-card even:bg-muted/30'>
                    <TableCell className='py-2 font-medium'>
                      {t.first_name} {t.last_name}
                    </TableCell>
                    <TableCell>{t.type}</TableCell>
                    <TableCell>{t.ticket_number || '-'}</TableCell>
                    {[
                      t.fare?.base_fare,
                      t.fare?.total_tax,
                      t.fare?.discount,
                      t.fare?.convenience_fee,
                      t.fare?.ait,
                      t.fare?.payable,
                      t.fare?.total_price,
                      t.fare?.vendor_total
                    ].map((value, index) => (
                      <TableCell key={index} className='py-2 tabular-nums'>
                        {value == null ? '-' : Number(value).toLocaleString('en-US')}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
          <div className='space-y-3'>
            {[
              ['Booking invoice', r.booking_invoice],
              ['Reissue invoice', r.reissue_invoice]
            ].map(([title, invoice]) => {
              if (typeof invoice !== 'object' || !invoice) return null;
              return (
                <section key={String(title)} className='space-y-2 rounded-[5px] border bg-card p-3'>
                  <h3 className='font-semibold'>{String(title)}</h3>
                  <Link
                    className='text-primary underline'
                    href={'/dashboard/agency-invoice/' + invoice.id}
                  >
                    {invoice.invoice_number}
                  </Link>
                  <Info
                    title='Amounts'
                    values={{
                      Total: invoice.total_amount,
                      Paid: invoice.amount_paid,
                      Refunded: invoice.amount_refunded,
                      Due: invoice.due,
                      Description: invoice.description,
                      'Due clear time': invoice.due_clear_last_date
                    }}
                  />
                  {invoice.payments?.map((p) => (
                    <p key={p.id} className='text-sm'>
                      {String(p.date)} | {p.type} | {p.amount} | {p.details} | {p.ref}
                    </p>
                  ))}
                </section>
              );
            })}
          </div>
        </div>
        <aside className='min-w-0 space-y-3 xl:col-span-2'>
          <section className='space-y-2 rounded-[5px] border bg-card p-3'>
            <h3 className='flex items-center gap-2 text-sm font-medium'>
              <Icons.teams className='size-4' />
              Agency information
            </h3>
            <Link
              className='text-sm font-medium text-primary underline'
              href={'/dashboard/agency/' + r.agency_id}
            >
              {r.booked_by}
            </Link>
            {r.contact_phone && <p className='text-sm text-muted-foreground'>{r.contact_phone}</p>}
          </section>{' '}
          <Info
            title='Request information'
            values={{
              'Request type': r.request_type,
              Started: r.started_at,
              Completed: r.completed_at,
              'Reissue date': r.reissue_date,
              'Client note': r.client_note,
              'Admin note': r.admin_note,
              'Rejection reason': r.reject_reason,
              'Client accepts':
                r.client_accepts == null ? 'Pending' : r.client_accepts ? 'Yes' : 'No',
              'Acceptance deadline': r.client_accepts_last_time,
              Staff: r.assigned_staff_info?.name,
              'Staff status': r.staff_status,
              'Completed by': r.completed_by,
              'Contact phone': r.contact_phone
            }}
          />
          {supportsAirlineTracking(r) && (
            <section className='space-y-2 rounded-[5px] border bg-card p-3'>
              <div className='flex flex-wrap items-center gap-3'>
                <h3 className='font-semibold'>{airlineStatusLabel(r.external_status)}</h3>
                <span className='text-xs text-muted-foreground'>
                  {r.external_status_updated_at}
                </span>
                <Button size='sm' variant='outline' onClick={() => setShowHistory(!showHistory)}>
                  Airline history
                </Button>
                {canTrack && (
                  <Button size='sm' onClick={() => openAction('external-status')}>
                    Record airline status
                  </Button>
                )}
              </div>
              {showHistory && (
                <>
                  {history.isPending ? (
                    <p>Loading history...</p>
                  ) : history.isError ? (
                    <p className='text-destructive'>
                      {history.error.message}{' '}
                      <Button onClick={() => void history.refetch()}>Retry</Button>
                    </p>
                  ) : (
                    <>
                      {history.data?.data?.map((h) => (
                        <div key={h.id} className='space-y-1 border-l-2 pl-3 text-sm'>
                          <p>
                            {airlineStatusLabel(h.previous_status)} to{' '}
                            {airlineStatusLabel(h.external_status)}
                          </p>
                          <p className='text-muted-foreground'>
                            {h.created_at} | Admin {h.changed_by ?? '-'}
                          </p>
                          {h.public_note && <p>Public note | {h.public_note}</p>}
                          {h.internal_note && <p>Internal note | {h.internal_note}</p>}
                        </div>
                      ))}
                      {!history.data?.data?.length && <p>No history recorded.</p>}
                    </>
                  )}
                  <div className='flex gap-2'>
                    <Button
                      size='sm'
                      variant='outline'
                      disabled={!historyPage || history.isFetching}
                      onClick={() => setHistoryPage(historyPage - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      size='sm'
                      variant='outline'
                      disabled={
                        (historyPage + 1) * 20 >= Number(history.data?.total ?? 0) ||
                        history.isFetching
                      }
                      onClick={() => setHistoryPage(historyPage + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </>
              )}
            </section>
          )}
        </aside>
      </div>{' '}
      <Dialog
        open={!!action}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) setAction('');
        }}
      >
        <DialogContent className='max-h-[85dvh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle>
              {action === 'external-status'
                ? 'Record airline status'
                : action === 'assign'
                  ? 'Assign staff'
                  : `${action.charAt(0).toUpperCase() + action.slice(1)} ${r.request_type.toLowerCase()} request`}
            </DialogTitle>
            <DialogDescription>Request #{r.id}</DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(e) => {
              e.preventDefault();
              if (!mutation.isPending) mutation.mutate();
            }}
          >
            {action === 'complete' && <p>Complete this request and apply its financial changes?</p>}
            {action === 'assign' && (
              <>
                <Label htmlFor='request-staff'>Staff member</Label>
                <select
                  required
                  id='request-staff'
                  className='h-9 w-full rounded-md border bg-background px-2'
                  value={form.staff_id || ''}
                  onChange={(e) => setForm({ ...form, staff_id: e.target.value })}
                >
                  <option value=''>Select staff</option>
                  {staff.data?.data?.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.username}
                    </option>
                  ))}
                </select>
                {staff.isError && (
                  <p className='text-destructive'>
                    {staff.error.message}{' '}
                    <Button type='button' onClick={() => void staff.refetch()}>
                      Retry
                    </Button>
                  </p>
                )}
              </>
            )}
            {action === 'external-status' && (
              <>
                <Label htmlFor='airline-status'>Airline status</Label>
                <select
                  required
                  id='airline-status'
                  className='h-9 w-full rounded-md border bg-background px-2'
                  value={form.external_status || ''}
                  onChange={(e) => setForm({ ...form, external_status: e.target.value })}
                >
                  <option value=''>Select status</option>
                  {Object.entries(airlineStatusLabels).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </>
            )}
            {Object.entries(fields).map(([key, label]) => (
              <div key={key} className='space-y-2'>
                <Label htmlFor={'request-' + key}>{label}</Label>
                {key.includes('note') || key === 'reject_reason' ? (
                  <Textarea
                    id={'request-' + key}
                    required={key === 'reject_reason'}
                    value={form[key] || ''}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                ) : (
                  <Input
                    id={'request-' + key}
                    type={key === 'deadline' ? 'datetime-local' : 'number'}
                    min={key === 'deadline' ? undefined : 0}
                    step={key === 'deadline' ? undefined : 'any'}
                    value={form[key] || ''}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                )}
              </div>
            ))}
            <div className='flex justify-end gap-2'>
              <Button
                type='button'
                variant='outline'
                disabled={mutation.isPending}
                onClick={() => setAction('')}
              >
                Cancel
              </Button>
              <LoadingButton type='submit' loading={mutation.isPending}>
                Confirm
              </LoadingButton>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
