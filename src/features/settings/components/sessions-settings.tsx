'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { IconDeviceLaptop, IconDeviceMobile, IconLogout, IconRefresh } from '@tabler/icons-react';
import { toast } from 'sonner';
import { handleSessionExpired } from '@/lib/auth/browser-session';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingButton } from '@/components/ui/loading-button';
import { Spinner } from '@/components/ui/spinner';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { deviceDetails } from '@/lib/auth/session-device';
import { revokeAllSessions, revokeSession } from '../actions';
import { adminSessionsQuery } from '../api/queries';
import type { AdminSession } from '../api/types';
import { finishSettingsSession } from '../utils/finish-session';
import { SettingsSection } from './settings-section';

function formatDate(value: string | number) {
  const timestamp = typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : value;
  const date = new Date(timestamp);
  return !value || Number.isNaN(date.getTime())
    ? 'Unavailable'
    : new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
}

export function SessionsSettings({ email }: { email: string }) {
  const [selected, setSelected] = useState<AdminSession | 'all' | null>(null);
  const queryClient = useQueryClient();
  const query = useQuery(adminSessionsQuery(email));
  const mutation = useMutation({
    mutationFn: (target: AdminSession | 'all') =>
      target === 'all'
        ? revokeAllSessions()
        : revokeSession({ session_id: target.session_id, is_current: target.is_current }),
    onSuccess: async (result, target) => {
      if (handleSessionExpired(result)) return;
      if (!result.success) {
        toast.error(result.message || 'Unable to log out session');
        return;
      }
      setSelected(null);
      toast.success(result.message || 'Session logged out');
      if (target === 'all' || target.is_current) {
        finishSettingsSession();
        return;
      }
      const key = adminSessionsQuery(email).queryKey;
      await queryClient.cancelQueries({ queryKey: key, exact: true });
      queryClient.setQueryData<AdminSession[]>(key, (current) =>
        current?.filter((session) => session.session_id !== target.session_id)
      );
    },
    onError: () => toast.error('Unable to log out session')
  });
  const sessions = (query.data || []).toSorted(
    (a, b) => Number(b.is_current) - Number(a.is_current)
  );
  const busy = query.isFetching || mutation.isPending;

  return (
    <SettingsSection
      title='Active sessions'
      description='Manage the devices signed in to your account.'
    >
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Badge variant='outline'>
          {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
        </Badge>
        <LoadingButton
          variant='outline'
          size='sm'
          loading={query.isFetching}
          disabled={mutation.isPending}
          onClick={() => void query.refetch()}
        >
          <IconRefresh />
          Refresh sessions
        </LoadingButton>
      </div>
      {query.isPending && (
        <div role='status' className='flex items-center gap-2 py-8'>
          <Spinner />
          Loading sessions...
        </div>
      )}
      {query.isError && (
        <p role='alert' className='text-destructive text-sm'>
          {query.error.message || 'Unable to load sessions'}
        </p>
      )}
      {!query.isPending && !query.isError && sessions.length === 0 && (
        <p className='text-muted-foreground py-8 text-center text-sm'>No active sessions.</p>
      )}
      <div className='space-y-3'>
        {sessions.map((session) => {
          const device = deviceDetails(session.user_agent);
          const Device = device.mobile ? IconDeviceMobile : IconDeviceLaptop;
          return (
            <article key={session.session_id} className='space-y-4 rounded-xl border p-4'>
              <div className='flex flex-wrap items-start justify-between gap-3'>
                <div className='flex min-w-0 items-start gap-3'>
                  <div className='bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-lg'>
                    <Device className='size-5' />
                  </div>
                  <div className='min-w-0 space-y-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <h4 className='text-sm font-medium'>
                        {device.browser} on {device.os}
                      </h4>
                      {session.is_current && <Badge variant='secondary'>This device</Badge>}
                    </div>
                    <p className='text-muted-foreground text-xs break-all'>
                      {session.ip_address.replace(/^::ffff:/i, '') || 'Unavailable'} ·{' '}
                      {session.kind || 'Standard'} session
                    </p>
                  </div>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={busy}
                  onClick={() => setSelected(session)}
                >
                  <IconLogout />
                  {session.is_current ? 'Log out this device' : 'Log out session'}
                </Button>
              </div>
              <dl className='grid gap-3 border-t pt-3 text-sm sm:grid-cols-2'>
                <div>
                  <dt className='text-muted-foreground text-xs'>Signed in</dt>
                  <dd>{formatDate(session.created_at)}</dd>
                </div>
                <div>
                  <dt className='text-muted-foreground text-xs'>Last active</dt>
                  <dd>{formatDate(session.last_seen_at)}</dd>
                </div>
              </dl>
              {session.user_agent && (
                <details className='text-muted-foreground text-xs'>
                  <summary className='cursor-pointer'>Technical details</summary>
                  <p className='mt-2 break-all'>{session.user_agent}</p>
                </details>
              )}
            </article>
          );
        })}
      </div>
      <div className='flex flex-wrap items-center justify-between gap-4 rounded-xl border border-destructive/30 p-4'>
        <div className='space-y-1'>
          <h4 className='text-destructive text-sm font-medium'>Log out everywhere</h4>
          <p className='text-muted-foreground text-xs'>Sign out all devices, including this one.</p>
        </div>
        <Button
          variant='destructive'
          size='sm'
          disabled={busy || !sessions.length}
          onClick={() => setSelected('all')}
        >
          Log out all sessions
        </Button>
      </div>
      <AlertDialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) setSelected(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {selected === 'all' ? 'Log out all sessions?' : 'Log out this session?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selected === 'all'
                ? 'All signed-in devices, including this one, will be logged out.'
                : selected?.is_current
                  ? 'You will need to sign in again on this device.'
                  : 'The selected device will need to sign in again.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
            <LoadingButton
              variant='destructive'
              loading={mutation.isPending}
              disabled={!selected}
              onClick={() => {
                if (selected) mutation.mutate(selected);
              }}
            >
              Log out
            </LoadingButton>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  );
}
