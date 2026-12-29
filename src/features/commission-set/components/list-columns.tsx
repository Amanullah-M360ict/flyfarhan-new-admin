import Link from 'next/link';
import Image from 'next/image';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { adminPhotoUrl } from '@/features/auth/utils/profile-photo';
import { cn } from '@/lib/utils';
import type { CommissionSet, Vendor, ApiCommission } from '../api/types';
import { date } from '../utils';
export function Status({ value }: { value: boolean }) {
  return (
    <Badge
      variant='outline'
      className={cn(
        'text-[10px]',
        value
          ? 'border-success/20 bg-success/10 text-success-foreground'
          : 'bg-muted text-muted-foreground'
      )}
    >
      {value ? 'Active' : 'Inactive'}
    </Badge>
  );
}
export const setColumns: ApiDataColumn<CommissionSet>[] = [
  { accessorKey: 'id', header: 'ID', width: 55 },
  { accessorKey: 'name', header: 'Set name', wrap: true, minWidth: 160 },
  { id: 'status', header: 'Status', cell: (row) => <Status value={row.status} /> },
  { id: 'created', header: 'Created at', cell: (row) => date(row.created_at) },
  {
    id: 'actions',
    header: 'Actions',
    cell: (row) => (
      <Link
        href={'/dashboard/commission-set-list/' + row.id}
        className={cn(buttonVariants({ variant: 'outline', size: 'xs' }))}
      >
        Details
      </Link>
    )
  }
];
export const vendorColumns = (
  canWrite: boolean,
  onEdit: (vendor: Vendor) => void
): ApiDataColumn<Vendor>[] => [
  {
    id: 'vendor',
    header: 'Vendor',
    cell: (row) => (
      <div className='flex items-center gap-2'>
        {row.logo && (
          <Image
            src={adminPhotoUrl(row.logo)!}
            unoptimized
            width={28}
            height={20}
            className='max-h-5 w-7 object-contain'
            alt=''
          />
        )}
        <span>{row.api}</span>
      </div>
    )
  },
  { id: 'code', header: 'Code', cell: (row) => row.vendor_code || '-' },
  {
    id: 'actions',
    header: '',
    hidden: !canWrite,
    cell: (row) => (
      <Button size='xs' variant='outline' onClick={() => onEdit(row)}>
        Edit
      </Button>
    )
  }
];
export const apiColumns = (
  onEdit: (api: ApiCommission) => void,
  onToggle: (api: ApiCommission) => void,
  canWrite: boolean,
  busy: boolean,
  setId: number
): ApiDataColumn<ApiCommission>[] => [
  { accessorKey: 'api_name', header: 'API', className: 'font-medium' },
  {
    id: 'status',
    header: 'Status',
    cell: (row) =>
      canWrite ? (
        <Button
          size='xs'
          variant='ghost'
          disabled={busy}
          onClick={() => onToggle(row)}
          aria-label={(row.status ? 'Disable ' : 'Enable ') + row.api_name}
        >
          <Status value={row.status} />
        </Button>
      ) : (
        <Status value={row.status} />
      )
  },
  ...['domestic', 'from_dac', 'to_dac', 'soto'].map((key) => ({
    id: key,
    header: key.replaceAll('_', ' ').toUpperCase(),
    cell: (row: ApiCommission) =>
      row[('com_' + key) as 'com_domestic' | 'com_from_dac' | 'com_to_dac' | 'com_soto']
  })),
  { accessorKey: 'com_type', header: 'Type' },
  { accessorKey: 'com_mode', header: 'Mode' },
  {
    id: 'actions',
    header: 'Actions',
    cell: (row) => (
      <div className='flex gap-1'>
        {canWrite && (
          <Button size='xs' variant='outline' disabled={busy} onClick={() => onEdit(row)}>
            Edit
          </Button>
        )}
        <Link
          href={
            '/dashboard/airlineCommission-list/' +
            row.id +
            '?' +
            new URLSearchParams({ name: row.api_name, commissionSetID: String(setId) })
          }
          className={cn(buttonVariants({ variant: 'outline', size: 'xs' }))}
        >
          Rules
        </Link>
      </div>
    )
  }
];
