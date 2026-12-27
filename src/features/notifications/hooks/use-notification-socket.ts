'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  getSessionEndRequest,
  readBrowserSession,
  requestSessionEnd,
  SESSION_ENDING_EVENT
} from '@/lib/auth/browser-session';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import {
  notificationEventSchema,
  NOTIFICATION_PAGE_SIZE,
  type NotificationPage
} from '../api/types';
import { io } from 'socket.io-client';
import { notificationKey } from '../api/queries';

export function useNotificationSocket() {
  const { data: session, status } = useSession();
  const email = session?.user?.email;
  const queryClient = useQueryClient();

  useEffect(() => {
    if (status !== 'authenticated' || !email || getSessionEndRequest()) return;
    const base = process.env.NEXT_PUBLIC_BASE_SERVER_URL;
    if (!base) return;
    let origin: string;
    try {
      const backend = new URL(base);
      if (backend.protocol !== 'https:' && backend.protocol !== 'http:') return;
      origin = backend.origin;
    } catch {
      return;
    }

    // Authenticate only to the configured Farhan REST backend's own /admin namespace.
    const key = notificationKey(email);
    let active = true;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const socket = io(origin + '/admin', {
      autoConnect: false,
      auth: (callback) => {
        void readBrowserSession().then((result) => {
          if (!active) return;
          if (result.status === 'expired') {
            requestSessionEnd();
            return;
          }
          if (result.status === 'unavailable') {
            // Allow the normal socket retry path without terminating the session.
            callback({});
            return;
          }
          if (result.session.user?.email !== email) {
            socket.disconnect();
            return;
          }
          callback({
            token: 'Bearer ' + result.session.backendToken,
            id: 'someid',
            namespace: 'admin',
            room: 'admin'
          });
        });
      }
    });
    const refresh = () =>
      queryClient.invalidateQueries({ queryKey: key }, { cancelRefetch: false });
    socket.on('connect', () => {
      if (retry) clearTimeout(retry);
      retry = undefined;
      void refresh();
    });
    const scheduleReconnect = () => {
      if (!active || socket.active || retry) return;
      retry = setTimeout(() => {
        retry = undefined;
        if (active) {
          void refresh().finally(() => {
            if (active) socket.connect();
          });
        }
      }, 10_000);
    };
    socket.on('connect_error', scheduleReconnect);
    socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') scheduleReconnect();
    });
    const seen = new Set<number>();
    socket.on('new_notification', (payload: unknown) => {
      if (!active) return;
      const result = notificationEventSchema.safeParse(payload);
      if (result.success) {
        const notification = result.data;
        if (seen.has(notification.id)) return;
        if (seen.size >= 500) seen.clear();
        seen.add(notification.id);
        queryClient.setQueryData<InfiniteData<NotificationPage, number>>(key, (current) => {
          const firstPage = current?.pages[0];
          if (
            !current ||
            !firstPage ||
            current.pages.some((page) => page.data.some((item) => item.id === notification.id))
          )
            return current;
          return {
            ...current,
            pages: [
              {
                ...firstPage,
                total: firstPage.total + 1,
                unread_count:
                  firstPage.unread_count === undefined
                    ? undefined
                    : firstPage.unread_count + (notification.read ? 0 : 1),
                data: [notification, ...firstPage.data].slice(0, NOTIFICATION_PAGE_SIZE)
              },
              ...current.pages.slice(1)
            ]
          };
        });
      }
      // The backend remains authoritative for counts and offset pagination.
      void refresh();
    });
    const disconnect = () => {
      if (!active) return;
      active = false;
      if (retry) clearTimeout(retry);
      retry = undefined;
      socket.removeAllListeners();
      socket.disconnect();
    };
    window.addEventListener(SESSION_ENDING_EVENT, disconnect);
    socket.connect();

    return () => {
      window.removeEventListener(SESSION_ENDING_EVENT, disconnect);
      disconnect();
    };
  }, [email, status, queryClient]);
}
