import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Icons } from '@/components/icons';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { adminPhotoUrl } from '@/features/auth/utils/profile-photo';
import type { PartialPayment } from '../api/types';
import { partialMoney, partialPaidState, partialDate } from '../utils';
export function partialColumns({
  canWrite,
  disabled,
  onExpire,
  onPayments
}: {
  canWrite: boolean;
  disabled: boolean;
  onExpire: (row: PartialPayment) => void;
  onPayments: (row: PartialPayment) => void;
}): ApiDataColumn<PartialPayment>[] {
  return [
    {
      id: 'invoice',
      header: 'Invoice no.',
      cell: (row) => (
        <Link
          href={'/dashboard/agency-invoice/' + row.id}
          className='font-medium text-primary hover:underline'
        >
          {row.invoice_number || '#' + row.id}
        </Link>
      )
    },
    {
      id: 'booking',
      header: 'Booking ID',
      cell: (row) =>
        row.ref_id ? (
          <Link href={'/dashboard/flight-booking/' + row.ref_id} className='text-primary underline'>
            #{row.ref_id}
          </Link>
        ) : (
          '-'
        )
    },
    {
      id: 'total',
      header: 'Total amount',
      align: 'right',
      cell: (row) => partialMoney(row.total_amount)
    },
    {
      id: 'paid',
      header: 'Amount paid',
      align: 'right',
      cell: (row) => partialMoney(row.amount_paid)
    },
    {
      id: 'due',
      header: 'Due amount',
      align: 'right',
      cell: (row) => (
        <span
          className={
            partialPaidState(row.due) === 'unpaid'
              ? 'font-medium text-destructive'
              : partialPaidState(row.due) === 'paid'
                ? 'text-success-foreground'
                : ''
          }
        >
          {partialMoney(row.due)}
        </span>
      )
    },
    {
      id: 'payment-state',
      header: 'Payment status',
      cell: (row) => (
        <Badge
          variant='outline'
          className={
            partialPaidState(row.due) === 'paid'
              ? 'border-success/20 bg-success/10 text-success-foreground'
              : partialPaidState(row.due) === 'unpaid'
                ? 'border-destructive/20 bg-destructive/10 text-destructive'
                : ''
          }
        >
          {partialPaidState(row.due) === 'paid'
            ? 'Paid'
            : partialPaidState(row.due) === 'unpaid'
              ? 'Unpaid'
              : 'Unknown'}
        </Badge>
      )
    },
    {
      id: 'booking-state',
      header: 'Booking status',
      cell: (row) => (
        <Badge
          variant={row.booking?.status === 'cancelled' ? 'destructive' : 'outline'}
          className='capitalize'
        >
          {row.booking?.status || '-'}
        </Badge>
      )
    },
    { id: 'created', header: 'Invoice date', cell: (row) => partialDate(row.created_at, true) },
    {
      id: 'deadline',
      header: 'Settlement within',
      cell: (row) => partialDate(row.due_clear_last_date, true)
    },
    { id: 'travel', header: 'Travel date', cell: (row) => partialDate(row.booking?.travel_date) },
    {
      id: 'agency',
      header: 'Agency',
      minWidth: 180,
      cell: (row) =>
        row.agency_info ? (
          <div className='flex items-center gap-2'>
            <Avatar className='size-7'>
              <AvatarImage src={adminPhotoUrl(row.agency_info.agency_logo)} />
              <AvatarFallback>{row.agency_info.agency_name?.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div>
              <Link
                href={'/dashboard/agency/' + row.agency_id}
                className='font-medium text-primary hover:underline'
              >
                {row.agency_info.agency_name}
              </Link>
              {row.agency_info.agency_phone && (
                <div className='flex items-center gap-2 text-muted-foreground'>
                  <a href={'tel:' + row.agency_info.agency_phone}>{row.agency_info.agency_phone}</a>
                  <a
                    aria-label='WhatsApp agency'
                    href={'https://wa.me/' + row.agency_info.agency_phone.replace(/\D/g, '')}
                    target='_blank'
                    rel='noreferrer'
                  >
                    <Icons.whatsapp className='size-3.5' />
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : (
          'Agency #' + row.agency_id
        )
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (row) => (
        <div className='flex items-center gap-1.5'>
          <Button
            type='button'
            size='xs'
            variant='outline'
            aria-haspopup='dialog'
            aria-label={'View payments for ' + (row.invoice_number || 'invoice #' + row.id)}
            disabled={disabled}
            onClick={() => onPayments(row)}
          >
            Payments ({row.payments?.length ?? 0})
          </Button>
          {canWrite && (
            <Button
              type='button'
              size='xs'
              variant='destructive'
              disabled={disabled}
              onClick={() => onExpire(row)}
            >
              Mark expired
            </Button>
          )}
        </div>
      )
    }
  ];
}
