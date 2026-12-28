'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ApiDataTable, type ApiDataColumn } from '@/components/data-table/api-data-table';
import {
  DataTableFilters,
  DataTableSearchFilter,
  DataTableSelectFilter
} from '@/components/data-table/api-table-filters';
import { hostedImage } from '@/features/flight-booking/utils';
import type { TAgencyUser } from '../api/types';
import { AgencyForm } from './agency-form';
import { AgencyToggle, AgencyConfirm, AgencyDocument } from './agency-actions';
const agencyUserColumns = (canWrite: boolean): ApiDataColumn<TAgencyUser>[] => [
  { id: '0', header: 'ID', cell: (u) => <>{u.id}</> },
  {
    id: '1',
    header: 'User',
    cell: (u) => (
      <>
        <div className='flex items-center gap-2'>
          <Avatar className='size-7'>
            <AvatarImage src={hostedImage(u.photo)} />
            <AvatarFallback>{u.name?.slice(0, 2)}</AvatarFallback>
          </Avatar>
          {u.name}
        </div>
      </>
    )
  },
  {
    id: '2',
    header: 'Contact',
    cell: (u) => (
      <>
        <a href={'mailto:' + u.email} className='block hover:underline'>
          {u.email}
        </a>
        <a href={'tel:' + u.mobile_number} className='text-xs text-muted-foreground'>
          {u.mobile_number}
        </a>
      </>
    )
  },
  {
    id: '3',
    header: 'Status',
    cell: (u) => (
      <>
        <AgencyToggle id={u.id} value={!!u.status} kind='user' disabled={!canWrite} />
      </>
    )
  },
  {
    id: '4',
    header: 'Last login',
    cell: (u) => <>{u.login_history?.[0]?.login_time?.replace('T', ' ').slice(0, 16) || '-'}</>
  },
  {
    id: '5',
    header: 'NID',
    cell: (u) => (
      <>
        <AgencyDocument path={u.nid} label='NID' />
      </>
    )
  },
  {
    id: '6',
    header: 'Actions',
    cell: (u) => (
      <>
        {canWrite && (
          <AgencyConfirm
            label='Reset password'
            title='Reset agency user password'
            description={
              'This signs the user out of all sessions and sends a new password to ' + u.email + '.'
            }
            path={'/user/' + u.id + '/reset-password'}
          />
        )}
      </>
    )
  }
];

export function AgencyUsers({
  agencyId,
  users,
  canWrite
}: {
  agencyId: number;
  users: TAgencyUser[];
  canWrite: boolean;
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [create, setCreate] = useState(false);
  const limit = 10;
  const filtered = users.filter(
    (u) =>
      (!search ||
        [u.name, u.email, u.mobile_number].some((v) =>
          v?.toLowerCase().includes(search.trim().toLowerCase())
        )) &&
      (!status || String(!!u.status) === status)
  );
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / limit)));
  const rows = filtered.slice((currentPage - 1) * limit, currentPage * limit);
  const columns = agencyUserColumns(canWrite);
  return (
    <section className='space-y-3 rounded-xl border bg-card p-3'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='text-sm font-semibold'>
          Agency users <span className='text-muted-foreground'>({users.length})</span>
        </h2>
        {canWrite && (
          <Button size='sm' onClick={() => setCreate(true)}>
            Create user
          </Button>
        )}
      </div>
      <ApiDataTable
        data={rows}
        columns={columns}
        caption='Agency users'
        emptyMessage='No users found.'
        filters={
          <DataTableFilters
            onReset={() => {
              setSearch('');
              setStatus('');
              setPage(1);
            }}
          >
            <DataTableSearchFilter
              label='Search agency users'
              placeholder='Search name, email or phone...'
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
            />
            <DataTableSelectFilter
              label='User status'
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All statuses' },
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Inactive' }
              ]}
            />
          </DataTableFilters>
        }
        pagination={{
          page: currentPage,
          pageSize: limit,
          total: filtered.length,
          label: 'users',
          onPageChange: setPage
        }}
      />
      {create && canWrite && (
        <AgencyForm mode='user' agencyId={agencyId} onClose={() => setCreate(false)} />
      )}
    </section>
  );
}
