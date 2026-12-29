import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Account } from '../api/types';
import { AccountAsset } from './account-asset';
const date = (value?: string | null) => (value ? value.replace('T', ' ').slice(0, 16) : '-');
export function accountColumns({
  canWrite,
  onEdit,
  disabled
}: {
  canWrite: boolean;
  onEdit: (account: Account) => void;
  disabled: boolean;
}): ApiDataColumn<Account>[] {
  return [
    { accessorKey: 'id', header: 'ID', width: 60 },
    { accessorKey: 'account_name', header: 'Account', minWidth: 140 },
    {
      id: 'number',
      header: 'Account number',
      cell: (account) => (
        <div>
          <span className='mr-2 text-muted-foreground'>{account.type}</span>
          {account.account_number || '-'}
        </div>
      )
    },
    {
      id: 'bank',
      header: 'Bank',
      cell: (account) => (account.type === 'BANK' ? account.bank_name || '-' : '-')
    },
    {
      id: 'images',
      header: 'Logo / QR',
      cell: (account) => (
        <div className='flex items-center gap-2'>
          <AccountAsset path={account.logo} label={account.account_name + ' logo'} />
          {account.type === 'MFS' && account.qr_code && (
            <AccountAsset path={account.qr_code} label={account.account_name + ' QR code'} />
          )}
        </div>
      )
    },
    { accessorKey: 'branch_name', header: 'Branch' },
    { accessorKey: 'routing_number', header: 'Routing number' },
    { id: 'created', header: 'Created at', cell: (account) => date(account.created_at) },
    { id: 'updated', header: 'Updated at', cell: (account) => date(account.updated_at) },
    { accessorKey: 'created_by', header: 'Created by' },
    { accessorKey: 'updated_by', header: 'Updated by' },
    {
      id: 'status',
      header: 'Status',
      cell: (account) => (
        <Badge
          variant='outline'
          className={
            account.is_active
              ? 'border-success/20 bg-success/10 text-success-foreground'
              : 'border-destructive/20 bg-destructive/10 text-destructive'
          }
        >
          {account.is_active ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
    {
      id: 'actions',
      header: 'Action',
      hidden: !canWrite,
      cell: (account) => (
        <Button
          type='button'
          size='xs'
          variant='outline'
          disabled={disabled}
          onClick={() => onEdit(account)}
        >
          Edit
        </Button>
      )
    }
  ];
}
