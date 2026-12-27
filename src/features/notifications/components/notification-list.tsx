'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@/components/ui/empty';
import { NotificationCard } from '@/components/ui/notification-card';
import { Spinner } from '@/components/ui/spinner';
import { LoadingButton } from '@/components/ui/loading-button';
import type { Notification } from '../api/types';
import type { useNotifications } from '../hooks/use-notifications';
import { notificationRoute } from '../utils/routes';

interface NotificationListProps {
  items: Notification[];
  state: ReturnType<typeof useNotifications>;
  compact?: boolean;
  onNavigate?: () => void;
}

export function NotificationList({ items, state, compact, onNavigate }: NotificationListProps) {
  const router = useRouter();
  const sentinel = useRef<HTMLDivElement>(null);
  const { query, markRead, loading, loadNextPage } = state;
  const { hasNextPage, isFetching, isError } = query;
  const busy = state.mutating;
  const hasItems = items.length > 0;

  useEffect(() => {
    const element = sentinel.current;
    if (!element || !hasNextPage || isError || !hasItems) return;

    // Keep the observer mounted while fetching and appending pages. Load only
    // when the sentinel enters the viewport, then rearm after it leaves.
    let wasVisible = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target !== element) continue;
          const visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
          if (visible && !wasVisible) void loadNextPage();
          wasVisible = visible;
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasNextPage, isError, hasItems, loadNextPage]);

  async function open(notification: Notification) {
    const route = notificationRoute(notification);
    if (!route) return;
    try {
      if (!notification.read) await markRead.mutateAsync(notification.id);
      onNavigate?.();
      router.push(route);
    } catch {
      // The mutation displays the error and leaves the notification unread.
    }
  }

  if (loading)
    return (
      <div className='flex items-center justify-center gap-2 py-12' role='status'>
        <Spinner />
        Loading notifications...
      </div>
    );
  if (isError && !query.data)
    return (
      <div className='space-y-3 p-4 text-center' role='alert'>
        <p className='text-muted-foreground text-sm'>Unable to load notifications.</p>
        <Button size='sm' variant='outline' onClick={() => void query.refetch()}>
          Retry
        </Button>
      </div>
    );

  return (
    <div
      className={
        compact ? 'flex flex-col gap-0.5 p-1' : 'flex flex-col gap-0.5 rounded-xl border p-1'
      }
    >
      {items.length === 0 && (
        <Empty className='py-12'>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <Icons.notification />
            </EmptyMedia>
            <EmptyTitle>No notifications</EmptyTitle>
            <EmptyDescription>
              {hasNextPage ? 'Load more to find matching notifications.' : 'You are all caught up.'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      {items.map((notification) => {
        const route = notificationRoute(notification);
        return (
          <NotificationCard
            key={notification.id}
            id={String(notification.id)}
            title={notification.title}
            body={notification.message}
            createdAt={notification.created_at}
            status={notification.read ? 'read' : 'unread'}
            actions={
              route
                ? [{ id: 'view', label: 'View details', type: 'redirect', executed: false }]
                : []
            }
            loadingActionId={busy ? 'view' : undefined}
            markAsReadDisabled={busy}
            onMarkAsRead={() => markRead.mutate(notification.id)}
            onAction={() => void open(notification)}
          />
        );
      })}
      {hasNextPage && (
        <div ref={sentinel} className='flex justify-center p-3'>
          <LoadingButton
            size='sm'
            variant='outline'
            loading={query.isFetchingNextPage}
            disabled={isFetching}
            onClick={() => void loadNextPage()}
          >
            Load more
          </LoadingButton>
        </div>
      )}
      {isError && query.data && (
        <div className='flex items-center justify-center gap-2 p-3 text-sm text-muted-foreground'>
          Unable to refresh notifications.
          <Button size='xs' variant='ghost' onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
