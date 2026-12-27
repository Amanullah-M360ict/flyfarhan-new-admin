'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { hostedImage } from '@/features/flight-booking/utils';
import type { TAgencyUser } from '../api/types';
import { AgencyForm } from './agency-form';
import { AgencyToggle, AgencyConfirm, AgencyDocument } from './agency-actions';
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
      <div className='flex flex-wrap gap-2'>
        <Input
          aria-label='Search agency users'
          className='sm:max-w-sm'
          placeholder='Search name, email or phone...'
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label='User status'
          className='h-8 rounded-md border bg-background px-2 text-sm'
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value=''>All statuses</option>
          <option value='true'>Active</option>
          <option value='false'>Inactive</option>
        </select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {['ID', 'User', 'Contact', 'Status', 'Last login', 'NID', 'Actions'].map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((u) => (
            <TableRow key={u.id}>
              <TableCell>{u.id}</TableCell>
              <TableCell>
                <div className='flex items-center gap-2'>
                  <Avatar className='size-7'>
                    <AvatarImage src={hostedImage(u.photo)} />
                    <AvatarFallback>{u.name?.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  {u.name}
                </div>
              </TableCell>
              <TableCell>
                <a href={'mailto:' + u.email} className='block hover:underline'>
                  {u.email}
                </a>
                <a href={'tel:' + u.mobile_number} className='text-xs text-muted-foreground'>
                  {u.mobile_number}
                </a>
              </TableCell>
              <TableCell>
                <AgencyToggle id={u.id} value={!!u.status} kind='user' disabled={!canWrite} />
              </TableCell>
              <TableCell>
                {u.login_history?.[0]?.login_time?.replace('T', ' ').slice(0, 16) || '-'}
              </TableCell>
              <TableCell>
                <AgencyDocument path={u.nid} label='NID' />
              </TableCell>
              <TableCell>
                {canWrite && (
                  <AgencyConfirm
                    label='Reset password'
                    title='Reset agency user password'
                    description={
                      'This signs the user out of all sessions and sends a new password to ' +
                      u.email +
                      '.'
                    }
                    path={'/user/' + u.id + '/reset-password'}
                  />
                )}
              </TableCell>
            </TableRow>
          ))}
          {!rows.length && (
            <TableRow>
              <TableCell colSpan={7} className='h-20 text-center'>
                No users found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className='flex items-center justify-between gap-2 text-sm'>
        <span>{filtered.length} users</span>
        <div className='flex items-center gap-2'>
          <Button
            size='sm'
            variant='outline'
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </Button>
          <span>Page {currentPage}</span>
          <Button
            size='sm'
            variant='outline'
            disabled={currentPage * limit >= filtered.length}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      </div>
      {create && canWrite && (
        <AgencyForm mode='user' agencyId={agencyId} onClose={() => setCreate(false)} />
      )}
    </section>
  );
}
