import Link from 'next/link';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { adminPhotoUrl } from '@/features/auth/utils/profile-photo';
import type { OnlineDeposit } from '../api/types';
import { onlineDepositAmount, onlineDepositDate } from '../utils';
export const onlineDepositColumns: ApiDataColumn<OnlineDeposit>[] = [
  { accessorKey: 'id', header: 'ID', width: 60 },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => (
      <Badge
        variant='outline'
        className={
          row.status === 'VALID'
            ? 'border-success/20 bg-success/10 text-success-foreground'
            : row.status === 'PENDING'
              ? 'border-warning/20 bg-warning/10 text-warning-foreground'
              : 'border-destructive/20 bg-destructive/10 text-destructive'
        }
      >
        {row.status || '-'}
      </Badge>
    )
  },
  {
    id: 'amount',
    header: 'Amount',
    align: 'right',
    className: 'font-medium',
    cell: (row) => onlineDepositAmount(row.amount, row.currency)
  },
  { accessorKey: 'tran_id', header: 'Transaction ID' },
  { accessorKey: 'val_id', header: 'Validation ID' },
  {
    accessorKey: 'description',
    header: 'Description',
    wrap: true,
    minWidth: 180,
    className: 'max-w-72'
  },
  { id: 'created', header: 'Initiated at', cell: (row) => onlineDepositDate(row.created_at) },
  {
    id: 'transaction-date',
    header: 'Transaction date',
    cell: (row) => onlineDepositDate(row.transaction_date)
  },
  { accessorKey: 'bank_tran_id', header: 'Bank transaction ID' },
  {
    id: 'agency',
    header: 'Agency',
    minWidth: 200,
    cell: (row) =>
      row.agency_info ? (
        <div className='flex items-center gap-2'>
          <Avatar className='size-7'>
            <AvatarImage src={adminPhotoUrl(row.agency_info.logo)} />
            <AvatarFallback>{row.agency_info.name?.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <div>
            <Link
              href={'/dashboard/agency/' + row.agency_info.id}
              className='font-medium text-primary hover:underline'
            >
              {row.agency_info.name}
            </Link>
            {row.agency_info.phone && (
              <div className='flex items-center gap-2 text-muted-foreground'>
                <a href={'tel:' + row.agency_info.phone}>{row.agency_info.phone}</a>
                <a
                  aria-label='WhatsApp agency'
                  href={'https://wa.me/' + row.agency_info.phone.replace(/\D/g, '')}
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
  }
];
