'use client';

import { useState } from 'react';
import { Icons } from '@/components/icons';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useNotifications } from '../hooks/use-notifications';
import { useNotificationSound } from '../hooks/use-notification-sound';
import { useNotificationSocket } from '../hooks/use-notification-socket';
import { NotificationList } from './notification-list';

export function NotificationCenter() {
  useNotificationSocket();
  const [open, setOpen] = useState(false);
  const state = useNotifications();
  const count = state.unreadCount;
  useNotificationSound(state.email, state.latest, !!state.query.data);

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant='ghost'
              size='icon'
              className='text-muted-foreground hover:text-foreground relative'
            />
          }
        >
          <Icons.notification />
          {count > 0 && (
            <span className='bg-destructive ring-background absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white tabular-nums ring-2'>
              {count > 9 ? '9+' : count}
            </span>
          )}
          <span className='sr-only'>Notifications</span>
        </PopoverTrigger>
        <PopoverContent
          align='end'
          className='w-[calc(100vw-2rem)] p-0 sm:w-[380px]'
          sideOffset={8}
        >
          <div className='flex h-11 items-center justify-between border-b px-3'>
            <Link
              href='/dashboard/notifications'
              onClick={() => setOpen(false)}
              className='group flex items-center gap-1'
            >
              <h4 className='text-sm font-semibold group-hover:underline'>Notifications</h4>
              <Icons.chevronRight className='text-muted-foreground h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5' />
            </Link>
            <div className='flex items-center gap-2'>
              {count > 0 && (
                <>
                  <span className='bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs'>
                    {count} new
                  </span>
                  <LoadingButton
                    variant='ghost'
                    size='sm'
                    className='text-muted-foreground h-auto px-2 py-1 text-xs'
                    loading={state.markAllRead.isPending}
                    disabled={state.markRead.isPending}
                    onClick={() => state.markAllRead.mutate()}
                  >
                    Mark all as read
                  </LoadingButton>
                </>
              )}
            </div>
          </div>
          <ScrollArea className='h-[400px]'>
            {open && (
              <NotificationList
                items={state.notifications}
                state={state}
                compact
                onNavigate={() => setOpen(false)}
              />
            )}
          </ScrollArea>
        </PopoverContent>
      </Popover>
    </>
  );
}
