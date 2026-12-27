'use client';

import {
  useInfiniteQuery,
  useIsMutating,
  useMutation,
  useQueryClient,
  type InfiniteData
} from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import { notificationKey, notificationQuery, updateNotificationReadCache } from '../api/queries';
import type { NotificationPage } from '../api/types';
import { markAllNotificationsRead, markNotificationRead } from '../api/service';

export function useNotifications() {
  const { data: session, status } = useSession();
  const email = session?.user?.email || '';
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    ...notificationQuery(email),
    enabled: status === 'authenticated' && !!email
  });
  const key = notificationKey(email);
  const mutationKey = ['notification-read', email] as const;
  const mutating = useIsMutating({ mutationKey, exact: true }) > 0;
  const { fetchNextPage, hasNextPage } = query;

  const loadNextPage = useCallback(() => {
    // Read the shared query state synchronously so two mounted lists cannot
    // start competing requests before React has rendered isFetching.
    if (
      !email ||
      !hasNextPage ||
      queryClient.isFetching({ queryKey: notificationKey(email), exact: true }) > 0 ||
      queryClient.isMutating({ mutationKey: ['notification-read', email], exact: true }) > 0
    ) {
      return;
    }
    return fetchNextPage({ cancelRefetch: false });
  }, [email, fetchNextPage, hasNextPage, queryClient]);
  async function commitRead(id?: number) {
    // A pending page response could contain the pre-mutation read flag.
    // Cancel only that in-flight query and patch the shared cache after success.
    await queryClient.cancelQueries({ queryKey: key, exact: true });
    queryClient.setQueryData<InfiniteData<NotificationPage, number>>(key, (current) =>
      updateNotificationReadCache(current, id)
    );
  }

  const markRead = useMutation({
    mutationKey,
    mutationFn: markNotificationRead,
    scope: { id: 'notifications:' + email },
    onSuccess: (_result, id) => commitRead(id),
    onError: (error) => {
      if (!isSessionExpired(error)) toast.error('Unable to mark notification as read');
    }
  });
  const markAllRead = useMutation({
    mutationKey,
    mutationFn: markAllNotificationsRead,
    scope: { id: 'notifications:' + email },
    onSuccess: () => commitRead(),
    onError: (error) => {
      if (!isSessionExpired(error)) toast.error('Unable to mark notifications as read');
    }
  });
  const firstPage = query.data?.pages[0];
  const notifications =
    status === 'authenticated'
      ? Array.from(
          new Map(
            query.data?.pages.flatMap((page) => page.data).map((item) => [item.id, item])
          ).values()
        )
      : [];
  return {
    email,
    latest: firstPage?.data[0],
    notifications,
    unreadCount: firstPage?.unread_count ?? notifications.filter((item) => !item.read).length,
    total: firstPage?.total ?? 0,
    query,
    loadNextPage,
    mutating,
    markRead,
    markAllRead,
    loading: status === 'loading' || (status === 'authenticated' && query.isPending)
  };
}
