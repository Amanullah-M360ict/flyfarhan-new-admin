import { infiniteQueryOptions, type InfiniteData } from '@tanstack/react-query';
import { getNotifications } from './service';
import { NOTIFICATION_PAGE_SIZE, type NotificationPage } from './types';

export const notificationKey = (email: string) => ['notifications', email] as const;

export function notificationQuery(email: string) {
  return infiniteQueryOptions({
    queryKey: notificationKey(email),
    queryFn: ({ pageParam, signal }) => getNotifications(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastOffset) => {
      const nextOffset = lastOffset + lastPage.data.length;
      return lastPage.data.length === NOTIFICATION_PAGE_SIZE && nextOffset < lastPage.total
        ? nextOffset
        : undefined;
    },
    staleTime: 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false
  });
}

export function updateNotificationReadCache(
  current: InfiniteData<NotificationPage, number> | undefined,
  id?: number
): InfiniteData<NotificationPage, number> | undefined {
  if (!current) return current;
  const wasUnread =
    id !== undefined &&
    current.pages.some((page) =>
      page.data.some((notification) => notification.id === id && !notification.read)
    );
  if (id !== undefined && !wasUnread) return current;

  return {
    ...current,
    pages: current.pages.map((page) => ({
      ...page,
      unread_count:
        id === undefined
          ? 0
          : page.unread_count === undefined
            ? undefined
            : Math.max(0, page.unread_count - 1),
      data: page.data.map((notification) =>
        (id === undefined || notification.id === id) && !notification.read
          ? { ...notification, read: true }
          : notification
      )
    }))
  };
}
